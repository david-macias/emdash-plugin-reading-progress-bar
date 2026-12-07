/**
 * Plugin settings: schema (rendered as the admin form by EmDash), defaults,
 * and the defensive reader that applies those defaults.
 *
 * Important EmDash behavior (verified against the installed 1.5.0 types,
 * same as emdash-plugin-bluesky): the schema's `default` values fill the
 * generated admin form, but EmDash does NOT write them into the settings
 * store. A fresh install therefore reads `null` for every key until the
 * admin saves the form, so all code must read through `readSettings()`,
 * which applies defaults itself. `plugin:install` also seeds the defaults
 * into the store (see plugin.ts), but the reader stays defensive either way.
 */
import type { SettingField } from "emdash";
import type { BarPosition, BarStyle, DisplayMode, FloatingPosition } from "./types.js";
export declare const BAR_STYLES: readonly ["full", "floating"];
export declare const BAR_POSITIONS: readonly ["top", "bottom"];
export declare const FLOATING_POSITIONS: readonly ["right", "left", "bottom-right", "top-left"];
export declare const DISPLAY_MODES: readonly ["bar", "bar+percent", "percent"];
export interface ReadingProgressBarSettings {
    /** Full-width edge bar, or a floating bar/pill that follows the viewport. */
    style: BarStyle;
    /** Edge for the full-width bar. */
    position: BarPosition;
    /** Placement for the floating bar/pill. */
    floatingPosition: FloatingPosition;
    /** What to show: bar only, bar plus percentage, or percentage only. */
    displayMode: DisplayMode;
    /** Bar thickness in px. */
    height: number;
    /** Bar color as a CSS color. Empty = the theme accent. */
    color: string;
    /** CSS selector for the element progress is measured against. */
    articleSelector: string;
    /** Comma-separated path prefixes to show on. Empty = everywhere placed. */
    showOnPaths: string;
    /** Hide the bar when the article is shorter than this many px. */
    minArticleHeight: number;
    /** Overrides the translated aria label. Empty = use the locale dictionary. */
    customLabel: string;
}
export declare const DEFAULT_SETTINGS: ReadingProgressBarSettings;
export declare const SETTINGS_KEYS: (keyof ReadingProgressBarSettings)[];
/** The admin settings form, rendered automatically by EmDash (keyed by setting name). */
export declare const SETTINGS_SCHEMA: Record<string, SettingField>;
/**
 * Read settings defensively: any missing, null, or wrong-typed value falls
 * back to its default, and numbers are clamped to their schema ranges.
 * `raw` is the map of stored values (from ctx.settings.get per key).
 */
export declare function readSettings(raw: Record<string, unknown> | null | undefined): ReadingProgressBarSettings;
//# sourceMappingURL=settings.d.ts.map