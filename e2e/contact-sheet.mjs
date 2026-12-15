// Capture every combination at ~50% scroll in Chromium and build a
// labeled contact sheet David can eyeball in one page. Each shot is a
// zoomed crop around the bar/pill: full-viewport shots scale the 3px
// bar and 11px percent down to invisibility in a grid.
// Run: npm run test:e2e:sheet   (builds the harness site first)
import { execSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { combos } from "./combinations.mjs";
import { startServer } from "./serve.mjs";

execSync("npm run build && npx astro build --root e2e", { stdio: "inherit" });
const server = await startServer(4329);
await mkdir(new URL("./screenshots", import.meta.url), { recursive: true });

/** Crop region (CSS px, 1280x800 viewport) framing the bar for a combo. */
function clipFor(combo) {
  if (combo.kind === "full") {
    const y = combo.placement === "top" ? 0 : 730;
    // Bar-only: frame the fill boundary at center. With percent: frame
    // the percent at the right end.
    return combo.displayMode === "bar"
      ? { x: 340, y, width: 600, height: 70 }
      : { x: 880, y, width: 400, height: 70 };
  }
  if (combo.kind === "vertical") {
    return combo.placement === "right"
      ? { x: 1050, y: 230, width: 230, height: 340 }
      : { x: 0, y: 230, width: 230, height: 340 };
  }
  const right = combo.placement.endsWith("right");
  const top = combo.placement.startsWith("top");
  return { x: right ? 900 : 0, y: top ? 0 : 680, width: 380, height: 120 };
}

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1280, height: 800 },
  deviceScaleFactor: 2,
});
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
    clip: clipFor(combo),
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
      <img src="${shots.get(c.id)}" alt="${c.label}">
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
  figure { margin: 0; background: #1f2937; border-radius: 8px; overflow: hidden;
           padding: 10px 10px 0; }
  img { width: 100%; display: block; border: 1px solid #374151; border-radius: 4px;
        box-sizing: border-box; }
  figcaption { padding: 10px 12px; font-size: 14px; line-height: 1.5; }
  code { color: #9ca3af; font-size: 12px; }
</style>
</head>
<body>
<h1>Reading progress bar — all 24 combinations at 50% scroll (Chromium, zoomed crops)</h1>
<div class="grid">
${cards}
</div>
</body>
</html>
`;
const out = new URL("./contact-sheet.html", import.meta.url);
await writeFile(out, html);
console.log(`contact sheet: ${out.pathname}`);
