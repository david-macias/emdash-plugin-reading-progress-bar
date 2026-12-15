/**
 * Package entry point (the "." export).
 *
 * The site registers the plugin by adding the descriptor to `plugins: []`
 * in astro.config.mjs:
 *
 *   import { readingProgressBarPlugin } from "emdash-plugin-reading-progress-bar";
 *   export default defineConfig({
 *     integrations: [emdash({ plugins: [readingProgressBarPlugin()] })],
 *   });
 *
 * The descriptor's `entrypoint` is this package itself; the host imports
 * the named `createPlugin` export from it and calls it with the
 * descriptor's options.
 */

import type { PluginDescriptor } from "emdash";
import { PLUGIN_ID, PLUGIN_VERSION } from "./constants.js";
import { createPlugin, type ReadingProgressBarPluginOptions } from "./plugin.js";

export { createPlugin, type ReadingProgressBarPluginOptions };
export { DEFAULT_SETTINGS, normalizeColor, readSettings, SETTINGS_SCHEMA } from "./settings.js";
export type { ReadingProgressBarSettings } from "./settings.js";
export { loadConfig, type ConfigContext } from "./config.js";
export type { ConfigResponse } from "./types.js";
export { getAriaLabel, LOCALES, primarySubtag } from "./locales.js";
export { matchesPaths, progressFor, shouldShow } from "./progress.js";
export type { BarPosition, BarStyle, DisplayMode, FloatingPosition } from "./types.js";
export default createPlugin;

/**
 * Descriptor factory. Returns the PluginDescriptor the site adds to its
 * `plugins: []` list. `componentsEntry` points at the "./astro" export,
 * which supplies the ReadingProgress component for site templates.
 */
export function readingProgressBarPlugin(
  _options: ReadingProgressBarPluginOptions = {},
): PluginDescriptor {
  return {
    id: PLUGIN_ID,
    version: PLUGIN_VERSION,
    format: "native",
    entrypoint: PLUGIN_ID,
    componentsEntry: `${PLUGIN_ID}/astro`,
    options: {},
  };
}
