/**
 * emdash-plugin-reading-progress-bar — native EmDash plugin.
 *
 * One Astro component plus one tiny inline script, and one public `config`
 * route that serves the stored admin settings to the component at render
 * time. No database, no cron, no network calls, no cookies, no tracking.
 *
 * Entry point contract (verified against installed EmDash 1.5.0, same as
 * emdash-plugin-bluesky):
 * - The host imports the named `createPlugin` export from the descriptor's
 *   entrypoint and calls it with the descriptor's options.
 * - `definePlugin` validates the id (simple `^[a-z0-9-]+$`), the semver
 *   version, and capabilities against PLUGIN_CAPABILITIES.
 */
import { definePlugin } from "emdash";
import { loadConfig } from "./config.js";
import { PLUGIN_ID, PLUGIN_VERSION } from "./constants.js";
import { DEFAULT_SETTINGS, SETTINGS_KEYS, SETTINGS_SCHEMA } from "./settings.js";
/** The plugin definition, built by `createPlugin()`. Exported for tests. */
export function buildPluginDefinition() {
    return definePlugin({
        id: PLUGIN_ID,
        displayName: "Reading Progress Bar",
        description: "A tiny floating reading progress bar for post pages. No tracking.",
        version: PLUGIN_VERSION,
        capabilities: [],
        hooks: {
            /**
             * Seed the schema defaults into the settings store. EmDash renders the
             * defaults in the admin form but does not write them to the store, so
             * without this a fresh install reads null for every key. `readSettings`
             * still applies defaults defensively — this is belt and suspenders.
             */
            "plugin:install": async (_event, ctx) => {
                for (const key of SETTINGS_KEYS) {
                    try {
                        const existing = await ctx.settings.get(key);
                        if (existing === null || existing === undefined) {
                            await ctx.settings.set(key, DEFAULT_SETTINGS[key]);
                        }
                    }
                    catch (cause) {
                        ctx.log.warn(`[${PLUGIN_ID}] failed to seed setting ${key}`, cause);
                    }
                }
                ctx.log.info(`[${PLUGIN_ID}] installed; defaults seeded`);
            },
        },
        admin: {
            settingsSchema: SETTINGS_SCHEMA,
        },
        routes: {
            /**
             * Public config route: GET /_emdash/api/plugins/emdash-plugin-reading-progress-bar/config
             * Returns the stored admin settings with defaults applied, so the
             * Astro component renders with the admin's choices. The component
             * fetches this at render time via getPublicPluginApiRouteHandler,
             * following Bluesky's `feed` route pattern. The response is wrapped
             * by the runtime in { success, data }. No caching: an admin change
             * must be visible on the next render, not after a max-age window.
             */
            config: {
                public: true,
                methods: ["GET"],
                cacheControl: "public, max-age=0, must-revalidate",
                request: { body: "none" },
                handler: async (ctx) => loadConfig(ctx),
            },
        },
    });
}
/**
 * Native entrypoint: the host calls `createPlugin(descriptor.options)`.
 * Options are unused in v1 (configuration lives in admin settings).
 */
export function createPlugin(_options = {}) {
    return buildPluginDefinition();
}
export default createPlugin;
//# sourceMappingURL=plugin.js.map