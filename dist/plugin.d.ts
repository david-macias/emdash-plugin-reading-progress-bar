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
/** Descriptor options. Reserved for future use; the plugin is configured via admin settings. */
export interface ReadingProgressBarPluginOptions {
}
/** The plugin definition, built by `createPlugin()`. Exported for tests. */
export declare function buildPluginDefinition(): import("emdash").ResolvedPlugin<import("emdash").PluginStorageConfig>;
/**
 * Native entrypoint: the host calls `createPlugin(descriptor.options)`.
 * Options are unused in v1 (configuration lives in admin settings).
 */
export declare function createPlugin(_options?: ReadingProgressBarPluginOptions): import("emdash").ResolvedPlugin<import("emdash").PluginStorageConfig>;
export default createPlugin;
//# sourceMappingURL=plugin.d.ts.map