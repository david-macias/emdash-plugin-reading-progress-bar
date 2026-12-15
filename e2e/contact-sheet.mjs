// Capture every combination at ~50% scroll in Chromium and build a
// labeled contact sheet David can eyeball in one page.
// Run: npm run test:e2e:sheet   (builds the harness site first)
import { execSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { combos } from "./combinations.mjs";
import { startServer } from "./serve.mjs";

execSync("npm run build && npx astro build --root e2e", { stdio: "inherit" });
const server = await startServer(4329);
await mkdir(new URL("./screenshots", import.meta.url), { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const shots = new Map();
for (const combo of combos) {
  await page.goto(`http://127.0.0.1:4329/c/${combo.id}/`);
  await page.waitForSelector("[data-rp]:not([hidden])");
  await page.evaluate(() => {
    const article = document.querySelector("article");
    const top = article.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + 0.5 * (article.offsetHeight - window.innerHeight));
  });
  await page.waitForFunction(
    () => document.querySelector("[data-rp]")?.getAttribute("aria-valuenow") === "50",
  );
  await page.waitForTimeout(300); // fill transition
  const png = await page.screenshot({
    path: new URL(`./screenshots/${combo.id}.png`, import.meta.url).pathname,
  });
  // Embed as a data URI so the sheet is one self-contained file; a
  // relative screenshots/ path breaks when the HTML is shared on its own.
  shots.set(combo.id, `data:image/png;base64,${png.toString("base64")}`);
  console.log(`shot ${combo.id}`);
}
await browser.close();
server.close();

const cards = combos
  .map(
    (c) => `    <figure>
      <img src="${shots.get(c.id)}" alt="${c.label}" loading="lazy">
      <figcaption>${c.label}<br><code>${c.id}</code></figcaption>
    </figure>`,
  )
  .join("\n");
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Reading progress bar — all 24 combinations at 50%</title>
<style>
  body { margin: 0; padding: 24px; background: #111827; color: #e5e7eb;
         font-family: system-ui, sans-serif; }
  h1 { font-size: 20px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(420px, 1fr));
          gap: 20px; }
  figure { margin: 0; background: #1f2937; border-radius: 8px; overflow: hidden; }
  img { width: 100%; display: block; }
  figcaption { padding: 10px 12px; font-size: 14px; line-height: 1.5; }
  code { color: #9ca3af; font-size: 12px; }
</style>
</head>
<body>
<h1>Reading progress bar — all 24 combinations at 50% scroll (Chromium, 1280×800)</h1>
<div class="grid">
${cards}
</div>
</body>
</html>
`;
const out = new URL("./contact-sheet.html", import.meta.url);
await writeFile(out, html);
console.log(`contact sheet: ${out.pathname}`);
