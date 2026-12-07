/**
 * Admin settings loader for the public `config` route.
 *
 * Mirrors Bluesky's `loadSettings` in src/refresh.ts: read every settings
 * key from the store (missing keys fall back to defaults via
 * `readSettings()`), one failed read never fails the whole load. The
 * `config` route returns the result, and the Astro component fetches it
 * at render time — that is how admin changes reach the page. Before this
 * existed, the component only ever saw its hardcoded prop defaults, so
 * changing a setting in admin had no effect on the rendered bar (Dec 6).
 */
import { PLUGIN_ID } from "./constants.js";
import { readSettings, SETTINGS_KEYS, } from "./settings.js";
/**
 * Read all settings keys (missing keys fall back to defaults). The reads
 * run concurrently (Promise.all) instead of one at a time.
 */
export async function loadConfig(ctx) {
    const values = await Promise.all(SETTINGS_KEYS.map(async (key) => {
        try {
            return await ctx.settings.get(key);
        }
        catch (cause) {
            ctx.log.warn(`[${PLUGIN_ID}] failed to read setting ${key}`, cause);
            return null;
        }
    }));
    const raw = {};
    SETTINGS_KEYS.forEach((key, i) => {
        raw[key] = values[i];
    });
    return readSettings(raw);
}
//# sourceMappingURL=config.js.map