// Harness stub for the "emdash" package entry. The real entry pulls in
// cloudflare:workers / astro:content and cannot load in a bare Astro
// site; the component only needs definePlugin to exist (via the package
// root import for normalizeColor). Same passthrough shape as
// tests/stubs/emdash.ts.
export const definePlugin = (def) => def;
export default definePlugin;
