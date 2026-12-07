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
/** Placement for the floating bar/pill. `right-top` / `left-top` are vertical
 * corner bars; `top-left` (no hyphen after "top") is the top-left PILL and
 * is kept for backward compatibility — do not rename either. */
export type FloatingPosition = "right" | "left" | "right-top" | "left-top" | "bottom-right" | "top-left";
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