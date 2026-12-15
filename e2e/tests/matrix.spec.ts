import { expect, test } from "@playwright/test";
// @ts-expect-error plain .mjs shared with the Astro harness
import { combos } from "../combinations.mjs";
import {
  box,
  fillAnchorOffset,
  fillRatio,
  open,
  pct,
  root,
  scrollToPercent,
  track,
  viewport,
} from "./helpers";

interface Combo {
  id: string;
  label: string;
  kind: "full" | "vertical" | "pill";
  placement: string;
  displayMode: "bar" | "bar+percent" | "percent";
}

for (const combo of combos as Combo[]) {
  test(combo.label, async ({ page }) => {
    const vp = { width: 1280, height: 800 };
    await open(page, combo.id);
    expect(await viewport(page)).toEqual(vp);

    // displayMode: what is rendered at all.
    if (combo.displayMode === "percent") {
      await expect(track(page)).toHaveCount(0);
      await expect(pct(page)).toBeVisible();
    } else if (combo.displayMode === "bar") {
      await expect(track(page)).toBeVisible();
      await expect(pct(page)).toHaveCount(0);
    } else {
      await expect(track(page)).toBeVisible();
      await expect(pct(page)).toBeVisible();
    }
    const axis = combo.kind === "vertical" ? "y" : "x";
    const hasTrack = combo.displayMode !== "percent";
    const hasPct = combo.displayMode !== "bar";

    // 0% at the top.
    await scrollToPercent(page, 0);
    if (hasPct) await expect(pct(page)).toHaveText("0%");
    if (hasTrack) expect(await fillRatio(page, axis)).toBeLessThan(0.02);

    // Digit-shift regression: track x must not move between 5% and 100%.
    let trackXAt5: number | null = null;
    if (hasTrack) {
      await scrollToPercent(page, 5);
      trackXAt5 = (await box(page, ".rp-track")).x;
    }

    // ~50% mid-article: percent text and fill proportion track scroll.
    await scrollToPercent(page, 50);
    if (hasPct) await expect(pct(page)).toHaveText("50%");
    if (hasTrack) {
      const ratio = await fillRatio(page, axis);
      expect(ratio, `fill should be ~half at 50%, got ${ratio}`).toBeGreaterThan(0.42);
      expect(ratio).toBeLessThan(0.58);
      // Fill must grow from the track's start edge, not the center.
      const anchor = await fillAnchorOffset(page, axis);
      expect(Math.abs(anchor), `fill anchored at track start, offset ${anchor}`).toBeLessThan(2);
    }

    // Placement, measured mid-article.
    const rootBox = await box(page, "[data-rp]");
    if (combo.kind === "full") {
      expect(rootBox.x, "full bar starts at left edge").toBeLessThanOrEqual(1);
      expect(rootBox.width, "full bar spans viewport width").toBeGreaterThanOrEqual(vp.width - 1);
      if (combo.placement === "top") {
        expect(rootBox.y, "full-top at top edge").toBeLessThanOrEqual(1);
      } else {
        expect(rootBox.y + rootBox.height, "full-bottom at bottom edge").toBeGreaterThanOrEqual(
          vp.height - 1,
        );
      }
    } else if (combo.kind === "vertical") {
      const centerY = rootBox.y + rootBox.height / 2;
      expect(Math.abs(centerY - vp.height / 2), "vertical bar centered vertically").toBeLessThan(40);
      if (combo.placement === "right") {
        expect(rootBox.x + rootBox.width, "right bar at right edge").toBeGreaterThan(vp.width - 60);
        expect(rootBox.x, "right bar in right half").toBeGreaterThan(vp.width / 2);
      } else {
        expect(rootBox.x, "left bar at left edge").toBeLessThan(60);
      }
    } else {
      // Pill in its named corner. This is the assertion that would have
      // caught the Dec 7 top-left-pill-rendered-top-right bug.
      const [vSide, hSide] = combo.placement.split("-");
      if (hSide === "left") expect(rootBox.x, "pill at left").toBeLessThan(60);
      else expect(rootBox.x + rootBox.width, "pill at right").toBeGreaterThan(vp.width - 60);
      if (vSide === "top") expect(rootBox.y, "pill at top").toBeLessThan(60);
      else expect(rootBox.y + rootBox.height, "pill at bottom").toBeGreaterThan(vp.height - 60);
    }

    // 100% at the article end.
    await scrollToPercent(page, 100);
    await expect(root(page)).toHaveAttribute("aria-valuetext", "100%");
    if (hasPct) {
      await expect(pct(page)).toHaveText("100%");
      // Clipping regression: percent fully inside the viewport at 100%.
      const p = await box(page, ".rp-pct");
      expect(p.x, "percent not clipped on the left").toBeGreaterThanOrEqual(0);
      expect(p.y, "percent not clipped on the top").toBeGreaterThanOrEqual(0);
      expect(p.x + p.width, "percent not clipped on the right").toBeLessThanOrEqual(vp.width);
      expect(p.y + p.height, "percent not clipped on the bottom").toBeLessThanOrEqual(vp.height);
    }
    if (hasTrack) {
      expect(await fillRatio(page, axis), "fill full at 100%").toBeGreaterThan(0.98);
      const trackXAt100 = (await box(page, ".rp-track")).x;
      expect(
        Math.abs(trackXAt100 - trackXAt5!),
        `track x must not shift with digit count (5%: ${trackXAt5}, 100%: ${trackXAt100})`,
      ).toBeLessThanOrEqual(0.6);
    }
  });
}
