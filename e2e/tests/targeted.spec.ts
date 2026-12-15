import { expect, test } from "@playwright/test";
import { box, fill, fillRatio, open, pct, root, scrollToPercent } from "./helpers";

test("height 2 and 4 change vertical track thickness", async ({ page }) => {
  await open(page, "height-2");
  expect((await box(page, ".rp-track")).width).toBeCloseTo(2, 0);
  await open(page, "height-4");
  expect((await box(page, ".rp-track")).width).toBeCloseTo(4, 0);
});

for (const id of ["color-hash", "color-bare"]) {
  test(`${id} produces a purple fill`, async ({ page }) => {
    await open(page, id);
    await scrollToPercent(page, 50);
    const bg = await fill(page).evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(bg).toBe("rgb(109, 40, 217)");
  });
}

test("showOnPaths matching page shows the bar", async ({ page }) => {
  await open(page, "paths-match");
  await scrollToPercent(page, 50);
  await expect(pct(page)).toHaveText("50%");
});

test("showOnPaths non-matching page hides the bar", async ({ page }) => {
  await page.goto("/c/paths-nomatch/");
  await page.waitForTimeout(500);
  await expect(root(page)).toBeHidden();
  await page.evaluate(() => window.scrollTo(0, 1100));
  await page.waitForTimeout(300);
  await expect(root(page)).toBeHidden();
});

test("short article below minArticleHeight stays hidden", async ({ page }) => {
  await page.goto("/c/short-article/");
  await page.waitForTimeout(500);
  await expect(root(page)).toBeHidden();
});

test("customLabel sets the aria label", async ({ page }) => {
  await open(page, "custom-label");
  await expect(root(page)).toHaveAttribute("aria-label", "My custom label");
});

test("narrow viewport turns vertical edge bar into bottom-right pill", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, "floating-right-bar-percent");
  await scrollToPercent(page, 50);
  await expect(root(page)).toHaveClass(/rp--narrow/);
  const b = await box(page, "[data-rp]");
  expect(b.x + b.width, "pill at right edge").toBeGreaterThan(390 - 60);
  expect(b.y + b.height, "pill at bottom edge").toBeGreaterThan(844 - 60);
  const t = await box(page, ".rp-track");
  expect(t.width, "pill track is horizontal").toBeGreaterThan(50);
  expect(t.height).toBeLessThan(10);
});

test("custom articleSelector measures against that element", async ({ page }) => {
  await open(page, "custom-selector");
  await scrollToPercent(page, 50, "#story");
  await expect(pct(page)).toHaveText("50%");
  await scrollToPercent(page, 100, "#story");
  await expect(pct(page)).toHaveText("100%");
});

// Crossing the 640px breakpoint swaps the vertical bar for the narrow
// pill (and back), which swaps the fill's growth axis. The inline
// dimension from the old mode used to survive and update() returned
// early because the percentage had not changed, so at 50% the fill
// dropped to zero until the next scroll, and even then a stale inline
// height/width halved the fill thickness (Dec 15 review). Viewport
// height is held constant so the progress percentage itself does not
// move; assertions run after the resize with no further scrolling.
for (const id of ["floating-right-bar-percent", "floating-left-bar-percent"]) {
  test(`${id} survives resizing across 640px in both directions`, async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 800 });
    await open(page, id);
    await scrollToPercent(page, 50);
    await expect(root(page)).not.toHaveClass(/rp--narrow/);
    expect(await fillRatio(page, "y")).toBeCloseTo(0.5, 1);
    expect((await box(page, ".rp-fill")).width, "vertical fill thickness").toBeCloseTo(3, 0);

    // Wide -> narrow: fill must show 50% by width, full 4px thick,
    // without any scrolling after the resize.
    await page.setViewportSize({ width: 500, height: 800 });
    await page.waitForTimeout(400);
    await expect(root(page)).toHaveClass(/rp--narrow/);
    await expect(pct(page)).toHaveText("50%");
    await expect(root(page)).toHaveAttribute("aria-valuenow", "50");
    expect(await fillRatio(page, "x")).toBeCloseTo(0.5, 1);
    expect((await box(page, ".rp-fill")).height, "narrow pill fill thickness").toBeCloseTo(4, 0);
    // Narrow pill is a row like the corner pills: percentage beside
    // the bar, not stacked under it.
    const trackBox = await box(page, ".rp-track");
    const pctBox = await box(page, ".rp-pct");
    expect(pctBox.x, "percent beside bar").toBeGreaterThanOrEqual(trackBox.x + trackBox.width - 1);
    expect(pctBox.y, "percent not under bar").toBeLessThan(trackBox.y + trackBox.height);

    // Narrow -> wide: same assertions on the vertical axis.
    await page.setViewportSize({ width: 1000, height: 800 });
    await page.waitForTimeout(400);
    await expect(root(page)).not.toHaveClass(/rp--narrow/);
    await expect(pct(page)).toHaveText("50%");
    await expect(root(page)).toHaveAttribute("aria-valuenow", "50");
    expect(await fillRatio(page, "y")).toBeCloseTo(0.5, 1);
    expect((await box(page, ".rp-fill")).width, "vertical fill thickness after resize back").toBeCloseTo(3, 0);
  });
}
