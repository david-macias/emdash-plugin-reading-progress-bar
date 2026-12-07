/**
 * Public data shapes shared between the plugin runtime (src/) and the
 * Astro component (astro/). This module has no imports, so it can be
 * published as the package's "./types" export and imported by .astro
 * files without pulling in any runtime code.
 */
/** Full-width bar pinned to the top/bottom edge, or a floating bar/pill. */
export type BarStyle = "full" | "floating";
/** Edge for the full-width bar. */
export type BarPosition = "top" | "bottom";
/** Placement for the floating bar/pill. `right` / `left` are vertical
 * edge bars, centered vertically. The four corners (`top-right`,
 * `top-left`, `bottom-right`, `bottom-left`) are pills. The old
 * `right-top` / `left-top` vertical corner bars were removed Dec 7
 * (never shipped to a tested build); the defensive reader falls back
 * to `right` for them. */
export type FloatingPosition = "right" | "left" | "top-right" | "top-left" | "bottom-right" | "bottom-left";
/** What the component shows: bar only, bar plus percentage, or percentage only. */
export type DisplayMode = "bar" | "bar+percent" | "percent";
import type { ReadingProgressBarSettings } from "./settings.js";
/**
 * What the public `config` route returns (inside the runtime's data
 * envelope): the stored admin settings with defaults applied. The Astro
 * component fetches this at render time; see src/config.ts.
 */
export type ConfigResponse = ReadingProgressBarSettings;
//# sourceMappingURL=types.d.ts.map