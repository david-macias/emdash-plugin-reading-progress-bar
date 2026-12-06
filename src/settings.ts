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

export const BAR_STYLES = ["full", "floating"] as const;
export const BAR_POSITIONS = ["top", "bottom"] as const;
export const FLOATING_POSITIONS = ["right", "left", "bottom-right", "top-left"] as const;
export const DISPLAY_MODES = ["bar", "bar+percent", "percent"] as const;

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

export const DEFAULT_SETTINGS: ReadingProgressBarSettings = {
  style: "floating",
  position: "top",
  floatingPosition: "right",
  displayMode: "bar+percent",
  height: 3,
  color: "",
  articleSelector: "article",
  showOnPaths: "/posts/",
  minArticleHeight: 600,
  customLabel: "",
};

export const SETTINGS_KEYS = Object.keys(DEFAULT_SETTINGS) as (keyof ReadingProgressBarSettings)[];

/** The admin settings form, rendered automatically by EmDash (keyed by setting name). */
export const SETTINGS_SCHEMA: Record<string, SettingField> = {
  style: {
    type: "select",
    label: "Bar style",
    description:
      "Full-width bar pinned to the top or bottom edge, or a floating bar that stays with the reader as they scroll.",
    options: [
      { value: "full", label: "Full-width bar" },
      { value: "floating", label: "Floating bar" },
    ],
    default: DEFAULT_SETTINGS.style,
  },
  position: {
    type: "select",
    label: "Full bar position",
    description: "Edge for the full-width bar. Only used when the bar style is full-width.",
    options: [
      { value: "top", label: "Top" },
      { value: "bottom", label: "Bottom" },
    ],
    default: DEFAULT_SETTINGS.position,
  },
  floatingPosition: {
    type: "select",
    label: "Floating position",
    description:
      "Where the floating bar sits. Right and left are vertical edge bars; bottom-right and top-left are pills with a mini bar and percentage.",
    options: [
      { value: "right", label: "Right edge" },
      { value: "left", label: "Left edge" },
      { value: "bottom-right", label: "Bottom right pill" },
      { value: "top-left", label: "Top left pill" },
    ],
    default: DEFAULT_SETTINGS.floatingPosition,
  },
  displayMode: {
    type: "select",
    label: "What to show",
    description:
      "Bar only, bar plus percentage text, or percentage text only. For a vertical floating bar the percentage sits below the bar; for a pill it sits inside.",
    options: [
      { value: "bar", label: "Bar only" },
      { value: "bar+percent", label: "Bar and percentage" },
      { value: "percent", label: "Percentage only" },
    ],
    default: DEFAULT_SETTINGS.displayMode,
  },
  height: {
    type: "number",
    label: "Bar thickness (px)",
    description: "Bar thickness in pixels (2-4).",
    default: DEFAULT_SETTINGS.height,
    min: 2,
    max: 4,
  },
  color: {
    type: "string",
    label: "Bar color",
    description:
      "A CSS color for the bar, e.g. #6d28d9. Leave empty to use the theme accent color.",
  },
  articleSelector: {
    type: "string",
    label: "Article selector",
    description:
      "CSS selector for the element progress is measured against. Default is article.",
  },
  showOnPaths: {
    type: "string",
    label: "Show on paths",
    description:
      "Comma-separated path prefixes to show the bar on, e.g. /posts/,/blog/. Leave empty to show it everywhere the component is placed.",
  },
  minArticleHeight: {
    type: "number",
    label: "Minimum article height (px)",
    description:
      "Hide the bar when the article is shorter than this, so short posts do not get a bar that jumps straight to 100%.",
    default: DEFAULT_SETTINGS.minArticleHeight,
    min: 0,
    max: 5000,
  },
  customLabel: {
    type: "string",
    label: "Custom aria label",
    description:
      "Overrides the translated screen-reader label for the bar. Leave empty to use the reader's language (English, German, French, Spanish, Italian, Japanese).",
  },
};

/**
 * Read settings defensively: any missing, null, or wrong-typed value falls
 * back to its default, and numbers are clamped to their schema ranges.
 * `raw` is the map of stored values (from ctx.settings.get per key).
 */
export function readSettings(
  raw: Record<string, unknown> | null | undefined,
): ReadingProgressBarSettings {
  const source = raw ?? {};
  return {
    style: readSelect(source.style, BAR_STYLES, DEFAULT_SETTINGS.style),
    position: readSelect(source.position, BAR_POSITIONS, DEFAULT_SETTINGS.position),
    floatingPosition: readSelect(
      source.floatingPosition,
      FLOATING_POSITIONS,
      DEFAULT_SETTINGS.floatingPosition,
    ),
    displayMode: readSelect(source.displayMode, DISPLAY_MODES, DEFAULT_SETTINGS.displayMode),
    height: clampNumber(source.height, 2, 4, DEFAULT_SETTINGS.height),
    color: typeof source.color === "string" ? source.color.trim() : DEFAULT_SETTINGS.color,
    articleSelector:
      typeof source.articleSelector === "string" && source.articleSelector.trim()
        ? source.articleSelector.trim()
        : DEFAULT_SETTINGS.articleSelector,
    showOnPaths:
      typeof source.showOnPaths === "string" ? source.showOnPaths : DEFAULT_SETTINGS.showOnPaths,
    minArticleHeight: clampNumber(
      source.minArticleHeight,
      0,
      5000,
      DEFAULT_SETTINGS.minArticleHeight,
    ),
    customLabel:
      typeof source.customLabel === "string" ? source.customLabel : DEFAULT_SETTINGS.customLabel,
  };
}

function readSelect<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T,
): T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === "number" && Number.isFinite(value) ? Math.floor(value) : fallback;
  return Math.min(max, Math.max(min, n));
}
