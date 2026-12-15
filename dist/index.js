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
import { PLUGIN_ID, PLUGIN_VERSION } from "./constants.js";
import { createPlugin } from "./plugin.js";
export { createPlugin };
export { DEFAULT_SETTINGS, normalizeColor, readSettings, SETTINGS_SCHEMA } from "./settings.js";
export { loadConfig } from "./config.js";
export { getAriaLabel, LOCALES, primarySubtag } from "./locales.js";
export { matchesPaths, progressFor, shouldShow } from "./progress.js";
export default createPlugin;
/**
 * Descriptor factory. Returns the PluginDescriptor the site adds to its
 * `plugins: []` list. `componentsEntry` points at the "./astro" export,
 * which supplies the ReadingProgress component for site templates.
 */
export function readingProgressBarPlugin(_options = {}) {
    return {
        id: PLUGIN_ID,
        version: PLUGIN_VERSION,
        format: "native",
        entrypoint: PLUGIN_ID,
        componentsEntry: `${PLUGIN_ID}/astro`,
        options: {},
    };
}
//# sourceMappingURL=index.js.map