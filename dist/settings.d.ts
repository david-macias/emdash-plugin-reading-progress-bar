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
export declare const FLOATING_POSITIONS: readonly ["right", "left", "top-right", "top-left", "bottom-right", "bottom-left"];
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
/**
 * The admin settings form, rendered automatically by EmDash (keyed by
 * setting name). Fields are ordered style-first: pick the style, then
 * what to show, then the settings for that style. Labels carry their
 * grouping ("Full-width bar: …", "Floating bar: …", "Bar: …") because
 * EmDash renders a flat list in schema order — there is no grouping
 * or section field in SettingField.
 *
 * Conditional show/hide is NOT supported by EmDash's SettingField type
 * (verified Dec 7 against installed emdash 1.7.0 src/plugins/types.ts:
 * the union is only type/label/description/default/min/max/options/
 * multiline/placeholder — no visibleWhen, dependsOn, showIf, condition,
 * or hidden field anywhere in the package, and the Bluesky plugin has no
 * precedent either). So the form cannot add/remove fields per style.
 * Instead, every style-dependent field says up front in its description
 * exactly when it applies, and fields that do nothing in a given mode are
 * ignored by the component.
 *
 * Why the form sometimes looks unchanged after a deploy (diagnosed Dec 7,
 * corrected same day): the schema is resolved LIVE from the deployed plugin
 * definition on every settings request (emdash
 * src/api/handlers/plugin-settings.ts, getPluginSettingsSchema), the
 * settings API answers `Cache-Control: private, no-store`, and the admin
 * SPA renders it in key order (Object.entries, @emdash-cms/admin
 * src/components/PluginSettings.tsx). The SPA's React Query cache is
 * in-memory only (staleTime 1 minute, no persister), so a plain page
 * reload always fetches the current schema — a hard refresh is NOT
 * needed. If the form still looks unchanged after a reload, the redeploy
 * had almost certainly not finished yet when the admin was opened (Dec 7:
 * the site push took ~2 minutes, so the build started ~11:09:30 and David
 * looked at 11:15, ~5 minutes in). The changes are also subtle — same 10
 * fields, only one moved — so at a glance the form looks the same.
 */
export declare const SETTINGS_SCHEMA: Record<string, SettingField>;
/**
 * Read settings defensively: any missing, null, or wrong-typed value falls
 * back to its default, and numbers are clamped to their schema ranges.
 * `raw` is the map of stored values (from ctx.settings.get per key).
 */
export declare function readSettings(raw: Record<string, unknown> | null | undefined): ReadingProgressBarSettings;
export declare function normalizeColor(value: unknown): string;
//# sourceMappingURL=settings.d.ts.map