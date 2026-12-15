import { expect, type Page } from "@playwright/test";

export const root = (page: Page) => page.locator("[data-rp]");
export const track = (page: Page) => page.locator(".rp-track");
export const fill = (page: Page) => page.locator(".rp-fill");
export const pct = (page: Page) => page.locator(".rp-pct");

/** Open a harness page and wait for the bar to unhide itself. */
export async function open(page: Page, id: string) {
  await page.goto(`/c/${id}/`);
  await expect(root(page)).toBeVisible();
}

/**
 * Scroll so the article progress should read `percent`, using the same
 * math as the component: (scrollY - articleTop) / (articleHeight -
 * viewportHeight). Then wait for the bar to report that value.
 */
export async function scrollToPercent(page: Page, percent: number, selector = "article") {
  await page.evaluate(
    ([p, sel]) => {
      const article = document.querySelector(sel as string)!;
      const top = article.getBoundingClientRect().top + window.scrollY;
      const y = top + ((p as number) / 100) * (article.offsetHeight - window.innerHeight);
      window.scrollTo(0, y);
    },
    [percent, selector],
  );
  await expect
    .poll(async () => Number(await root(page).getAttribute("aria-valuenow")), {
      message: `bar should report ${percent}%`,
    })
    .toBe(percent);
  // Let the 0.12s fill transition settle before measuring geometry.
  await page.waitForTimeout(250);
}

export async function box(page: Page, selector: string) {
  const b = await page.locator(selector).boundingBox();
  expect(b, `${selector} should have a bounding box`).not.toBeNull();
  return b!;
}

export async function viewport(page: Page) {
  return page.evaluate(() => ({ width: window.innerWidth, height: window.innerHeight }));
}

/** Fill proportion 0..1 along the axis the fill grows on. */
export async function fillRatio(page: Page, axis: "x" | "y") {
  const t = await box(page, ".rp-track");
  const f = await box(page, ".rp-fill");
  return axis === "x" ? f.width / t.width : f.height / t.height;
}

/**
 * Distance from the track's start edge to the fill's start edge along
 * the growth axis. Must be ~0: the fill grows from the start edge, not
 * from the center. (The full-width fill once grew from the center
 * because an invalid transform-origin value was dropped; fillRatio
 * alone could not see it.)
 */
export async function fillAnchorOffset(page: Page, axis: "x" | "y") {
  const t = await box(page, ".rp-track");
  const f = await box(page, ".rp-fill");
  return axis === "x" ? f.x - t.x : f.y - t.y;
}
