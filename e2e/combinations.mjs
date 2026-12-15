/**
 * Single source of truth for the e2e harness pages. Imported by the Astro
 * page generator (src/pages/c/[id].astro), the Playwright tests, and the
 * contact-sheet script, so a combination can never exist in one place
 * and not the others.
 */

const DISPLAY = [
  ["bar", "bar only"],
  ["bar+percent", "bar + percent"],
  ["percent", "percent only"],
];
const slug = (mode) => mode.replace("+", "-");

/** All 24 style combinations: 6 full-width + 18 floating. */
export const combos = [
  ...["top", "bottom"].flatMap((position) =>
    DISPLAY.map(([displayMode, dLabel]) => ({
      id: `full-${position}-${slug(displayMode)}`,
      label: `Full-width ${position}, ${dLabel}`,
      kind: "full",
      placement: position,
      displayMode,
      props: { style: "full", position, displayMode },
    })),
  ),
  ...["right", "left", "top-right", "top-left", "bottom-right", "bottom-left"].flatMap(
    (floatingPosition) =>
      DISPLAY.map(([displayMode, dLabel]) => ({
        id: `floating-${floatingPosition}-${slug(displayMode)}`,
        label: `Floating ${floatingPosition}, ${dLabel}`,
        kind:
          floatingPosition === "right" || floatingPosition === "left" ? "vertical" : "pill",
        placement: floatingPosition,
        displayMode,
        props: { style: "floating", floatingPosition, displayMode },
      })),
  ),
];

const base = { style: "floating", floatingPosition: "right", displayMode: "bar+percent" };

/** Targeted one-off pages for the non-matrix settings. */
export const targeted = [
  { id: "height-2", label: "Height 2px", props: { ...base, height: 2 } },
  { id: "height-4", label: "Height 4px", props: { ...base, height: 4 } },
  { id: "color-hash", label: "Color #6d28d9", props: { ...base, color: "#6d28d9" } },
  { id: "color-bare", label: "Color 6d28d9 (no #)", props: { ...base, color: "6d28d9" } },
  // Harness pages live under /c/, so /c/ matches and /posts/ does not.
  { id: "paths-match", label: "showOnPaths /c/ (matches)", props: { ...base, showOnPaths: "/c/" } },
  { id: "paths-nomatch", label: "showOnPaths /posts/ (no match)", props: { ...base, showOnPaths: "/posts/" } },
  { id: "short-article", label: "Short article (300px)", props: { ...base }, articleHeight: 300 },
  { id: "custom-label", label: "Custom aria label", props: { ...base, label: "My custom label" } },
  {
    id: "custom-selector",
    label: "Custom articleSelector #story",
    props: { ...base, articleSelector: "#story" },
    customElement: true,
  },
];

export const allPages = [...combos, ...targeted];
