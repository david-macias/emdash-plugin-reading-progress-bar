// README screenshots: the real component on a realistic article page,
// captured at 50% scroll. Reuses the e2e harness pages, then swaps the
// striped filler for blog typography before shooting.
// Run: node e2e/readme-shots.mjs   (builds the harness site first)
import { execSync } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { startServer } from "./serve.mjs";

const SHOTS = [
  ["floating-right-bar-percent", "docs/floating-right.png"],
  ["floating-top-right-bar-percent", "docs/pill-top-right.png"],
  ["full-top-bar-percent", "docs/full-width-top.png"],
];

const ARTICLE = `
  <p class="kicker">Essays on reading</p>
  <h1>The quiet case for knowing how far you have read</h1>
  <p class="byline">By A. Reader &middot; 8 min read</p>
  <p>There is a particular kind of discouragement that arrives somewhere in the middle of a long article, when the scrollbar thumb is small, the page is tall, and you have no honest sense of whether you are nearly done or barely started. Print never had this problem. A book tells you where you are by weight alone, the read pages thick in one hand, the unread in the other.</p>
  <p>The web took that signal away and replaced it with a scrollbar that measures the whole page, footer, comments, related links and all. On a modern article page the text might be a third of the total height. The scrollbar says you are halfway when the story has barely begun, or crawls while you read and then leaps through a footer the size of a small novel.</p>
  <p>A reading progress bar fixes the measurement, not the reading. It answers one narrow question: of this article, how much is behind me? Measured against the article itself rather than the page, the answer stays honest no matter how much furniture surrounds the text.</p>
  <h2>Where should it live?</h2>
  <p>The classic answer is a thin line pinned to the top of the viewport, filling left to right as you scroll. It is familiar, it is quiet, and on sites with a sticky header it can disappear underneath the navigation, which is either a flaw or a feature depending on how much you like your header.</p>
  <p>The alternative is to let the bar float. A short vertical bar on the edge of the screen, with the percentage underneath, stays in your peripheral vision without competing with the text. It reads like the edge of a book: a small, constant sense of thickness on either side of where you are.</p>
  <p>Corner pills split the difference. A small rounded card in any corner, mini bar and percentage inside, visible but out of the way. On narrow screens the vertical bar becomes a pill automatically, because an edge bar on a phone sits on top of the words.</p>
  <h2>What it should not do</h2>
  <p>It should not report you. Scroll depth is tempting analytics, and plenty of progress bars phone home with every percentage point. This one does not. Nothing is sent anywhere, nothing is stored, and there is no account, no dashboard, and no chart of your reading habits waiting in an admin panel.</p>
  <p>It should not guess at time, either. Minutes-left estimates are reading time in a trench coat, and reading time is a separate, crowded job. A percentage is a measurement. A minute count is a prediction about a person, and people read at the speed they read.</p>
  <p>And it should not move. A percentage that shifts sideways as it gains digits, or a bar that slides because the number under it got wider, draws the eye for the worst reason. The text sits in a fixed-width box, so five percent and a hundred percent occupy exactly the same space, and the bar never twitches.</p>
  <h2>Halfway</h2>
  <p>If you are reading this in the screenshot, you are halfway through the article, and the bar says so. That is the whole feature. It will not make the article shorter, or better, or more worth finishing. It just keeps the one promise print always kept: you can tell where you are.</p>
  <p>The rest is typography, which was always the point.</p>
`;

const CSS = `
  body { background: #fcfcfa; }
  article {
    max-width: 680px; margin: 0 auto; padding: 64px 24px;
    box-sizing: border-box; overflow: hidden;
    font-family: Georgia, "Times New Roman", serif;
    font-size: 19px; line-height: 1.75; color: #232323;
  }
  article .kicker {
    font-family: system-ui, sans-serif; font-size: 13px; font-weight: 700;
    letter-spacing: 0.12em; text-transform: uppercase; color: #6d28d9;
    margin: 0 0 16px;
  }
  article h1 { font-size: 42px; line-height: 1.15; margin: 0 0 16px; color: #141414; }
  article .byline {
    font-family: system-ui, sans-serif; font-size: 14px; color: #6b7280;
    margin: 0 0 40px; padding-bottom: 24px; border-bottom: 1px solid #e5e7eb;
  }
  article h2 { font-size: 28px; margin: 44px 0 16px; color: #141414; }
  article p { margin: 0 0 24px; }
`;

execSync("npm run build && npx astro build --root e2e", { stdio: "inherit" });
const server = await startServer(4333);
await mkdir(new URL("../docs", import.meta.url), { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1280, height: 800 },
  deviceScaleFactor: 1.5,
});
for (const [comboId, out] of SHOTS) {
  await page.goto(`http://127.0.0.1:4333/c/${comboId}/`);
  await page.waitForSelector("[data-rp]:not([hidden])");
  await page.evaluate(
    ([articleHtml, css]) => {
      const style = document.createElement("style");
      style.textContent = css;
      document.head.appendChild(style);
      const article = document.querySelector("article");
      article.className = "";
      article.innerHTML = articleHtml;
    },
    [ARTICLE, CSS],
  );
  await page.evaluate(() => {
    const article = document.querySelector("article");
    const top = article.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + 0.5 * (article.offsetHeight - window.innerHeight));
  });
  await page.waitForFunction(
    () => document.querySelector("[data-rp]")?.getAttribute("aria-valuenow") === "50",
  );
  await page.waitForTimeout(400); // fill transition
  await page.screenshot({ path: new URL(`../${out}`, import.meta.url).pathname });
  console.log(`shot ${out}`);
}
await browser.close();
server.close();
