/**
 * Plugin wiring tests: the definition createPlugin() returns (id, version,
 * capabilities, admin schema) and the plugin:install hook seeds defaults.
 *
 * These run against the tests/stubs/emdash.ts stand-in for definePlugin
 * (see vitest.config.ts). The REAL definePlugin validation is exercised
 * separately by importing the built dist against the installed emdash
 * 1.7.0 package (see the build verification notes in README).
 */
import { describe, expect, it } from "vitest";
import { createPlugin, readingProgressBarPlugin } from "../src/index.js";
import { buildPluginDefinition } from "../src/plugin.js";
import { SETTINGS_KEYS } from "../src/settings.js";
import { PLUGIN_ID, PLUGIN_VERSION } from "../src/constants.js";
import { makeCtx } from "./helpers.js";

function def() {
  return buildPluginDefinition() as Record<string, any>;
}

describe("createPlugin / descriptor", () => {
  it("returns a definition with the right id, version, and no capabilities", () => {
    const d = def();
    expect(d.id).toBe("emdash-plugin-reading-progress-bar");
    expect(d.id).toBe(PLUGIN_ID);
    expect(d.version).toBe(PLUGIN_VERSION);
    expect(d.displayName).toBe("Reading Progress Bar");
    expect(d.capabilities).toEqual([]);
  });

  // PLUGIN_VERSION sat at 0.1.0 through the 0.1.1 and 0.1.2 releases
  // because these tests hardcoded 0.1.0 too, so EmDash saw a stale
  // version and nothing failed (Dec 15 review). Compare against
  // package.json instead: any drift between the constant and the
  // package version fails the suite. During release prep the constant
  // is bumped first, so this test is red until package.json catches
  // up in the same release commit.
  it("PLUGIN_VERSION matches package.json", async () => {
    const { readFileSync } = await import("node:fs");
    const { fileURLToPath } = await import("node:url");
    const pkgPath = fileURLToPath(new URL("../package.json", import.meta.url));
    const pkg = JSON.parse(readFileSync(pkgPath, "utf-8"));
    expect(PLUGIN_VERSION).toBe(pkg.version);
  });

  it("declares the public config route, no cron, and no portable text blocks", () => {
    const d = def();
    expect(d.routes.config.public).toBe(true);
    expect(d.routes.config.methods).toEqual(["GET"]);
    expect(d.hooks.cron).toBeUndefined();
    expect(d.admin.portableTextBlocks).toBeUndefined();
  });

  it("declares settings for every documented key", () => {
    const d = def();
    const keys = Object.keys(d.admin.settingsSchema);
    expect(keys.sort()).toEqual([...SETTINGS_KEYS].sort());
    expect(keys).toContain("style");
    expect(keys).toContain("floatingPosition");
    expect(keys).toContain("displayMode");
    expect(keys).toContain("minArticleHeight");
  });

  it("readingProgressBarPlugin() returns a native descriptor pointing at this package", () => {
    const descriptor = readingProgressBarPlugin();
    expect(descriptor.id).toBe("emdash-plugin-reading-progress-bar");
    expect(descriptor.version).toBe(PLUGIN_VERSION);
    expect(descriptor.format).toBe("native");
    expect(descriptor.entrypoint).toBe("emdash-plugin-reading-progress-bar");
    expect(descriptor.componentsEntry).toBe("emdash-plugin-reading-progress-bar/astro");
  });

  it("createPlugin() and the default export build the same definition", () => {
    expect(JSON.stringify(createPlugin())).toBe(JSON.stringify(def()));
  });
});

describe("hooks", () => {
  it("plugin:install seeds the schema defaults without clobbering stored values", async () => {
    const d = def();
    const ctx = makeCtx({ settings: { style: "full", height: 4 } });
    await d.hooks["plugin:install"]({}, ctx);
    expect(ctx.settingsStore.get("style")).toBe("full");
    expect(ctx.settingsStore.get("height")).toBe(4);
    expect(ctx.settingsStore.get("floatingPosition")).toBe("right");
    expect(ctx.settingsStore.get("displayMode")).toBe("bar+percent");
    expect(ctx.settingsStore.get("minArticleHeight")).toBe(600);
    for (const key of SETTINGS_KEYS) {
      expect(ctx.settingsStore.has(key)).toBe(true);
    }
  });
});

describe("routes", () => {
  // The `config` route is how admin changes reach the page: the Astro
  // component fetches it at render time. Before it existed, the component
  // only ever saw its hardcoded prop defaults, so changing style or
  // displayMode in admin had no effect on the rendered bar (Dec 6).
  it("config route returns the stored settings", async () => {
    const d = def();
    const ctx = makeCtx({
      settings: { style: "full", displayMode: "percent", height: 4, floatingPosition: "left" },
    });
    const data = (await d.routes.config.handler(ctx)) as Record<string, unknown>;
    expect(data.style).toBe("full");
    expect(data.displayMode).toBe("percent");
    expect(data.height).toBe(4);
    expect(data.floatingPosition).toBe("left");
    // Keys not stored fall back to defaults.
    expect(data.position).toBe("top");
    expect(data.minArticleHeight).toBe(600);
    expect(data.showOnPaths).toBe("");
  });

  it("config route applies defaults when the store is empty", async () => {
    const d = def();
    const ctx = makeCtx({});
    const data = (await d.routes.config.handler(ctx)) as Record<string, unknown>;
    expect(data.style).toBe("floating");
    expect(data.position).toBe("top");
    expect(data.floatingPosition).toBe("right");
    expect(data.displayMode).toBe("bar+percent");
    expect(data.height).toBe(3);
    expect(data.color).toBe("");
    expect(data.articleSelector).toBe("article");
    expect(data.showOnPaths).toBe("");
    expect(data.minArticleHeight).toBe(600);
    expect(data.customLabel).toBe("");
  });

  it("config route falls back to defaults on wrong-typed values", async () => {
    const d = def();
    const ctx = makeCtx({ settings: { style: "bogus", displayMode: "all", height: "thick" } });
    const data = (await d.routes.config.handler(ctx)) as Record<string, unknown>;
    expect(data.style).toBe("floating");
    expect(data.displayMode).toBe("bar+percent");
    expect(data.height).toBe(3);
  });
});

describe("astro entry (./astro)", () => {
  // EmDash statically imports `blockComponents` from every native plugin's
  // ./astro entry at build time (virtual:emdash/block-components), so a
  // missing export fails the host build with [MISSING_EXPORT]. This plugin
  // is template-only and has no editor blocks, so the map must exist and
  // be empty. The entry cannot be imported in vitest (it re-exports a
  // .astro file), so the check is on the entry's source text instead.
  it("exports an empty blockComponents map", async () => {
    const { readFileSync } = await import("node:fs");
    const { fileURLToPath } = await import("node:url");
    const entryPath = fileURLToPath(
      new URL("../src/astro/index.ts", import.meta.url),
    );
    const src = readFileSync(entryPath, "utf-8");
    expect(src).toContain("export const blockComponents = {};");
  });

  // The component's showOnPaths default must be empty: single posts
  // live at /[slug], not /posts/, so a "/posts/" default kept the bar
  // hidden on every post on dmacias.org (Dec 6). Since the config-route
  // change (Dec 6) the default is applied in the resolution line, not a
  // destructuring default: explicit prop, stored setting, then "".
  // The component cannot be imported in vitest (it renders a .astro
  // file), so this checks the component source text, and
  // tests/settings.test.ts covers the DEFAULT_SETTINGS side of the
  // same default.
  it("defaults showOnPaths to empty in the component", async () => {
    const { readFileSync } = await import("node:fs");
    const { fileURLToPath } = await import("node:url");
    const componentPath = fileURLToPath(
      new URL("../astro/ReadingProgress.astro", import.meta.url),
    );
    const src = readFileSync(componentPath, "utf-8");
    expect(src).toContain('showOnPaths = showOnPathsProp ?? str(stored?.showOnPaths, "");');
    expect(src).not.toContain('showOnPaths = "/posts/"');
  });

  // The inline script runs synchronously during parsing, before the
  // <article> it measures exists in the DOM: the component is placed
  // in the template before the article element. Querying for the
  // article immediately returned null, so init bailed out silently
  // and the bar stayed hidden forever on every post (Dec 6). Init
  // must wait for DOMContentLoaded when the document is still loading.
  it("waits for DOMContentLoaded before measuring the article", async () => {
    const { readFileSync } = await import("node:fs");
    const { fileURLToPath } = await import("node:url");
    const componentPath = fileURLToPath(
      new URL("../astro/ReadingProgress.astro", import.meta.url),
    );
    const src = readFileSync(componentPath, "utf-8");
    expect(src).toContain('document.readyState === "loading"');
    expect(src).toContain('document.addEventListener("DOMContentLoaded", init)');
    // The article lookup must live inside init(), not at the top level
    // of an immediately-invoked function that runs during parsing.
    // (requestAnimationFrame(function () {...}) later in the file is
    // fine — only a line-start IIFE wrapping init is the bug.)
    expect(src).not.toContain("\n  (function () {");
    const initBody = src.slice(src.indexOf("function init() {"));
    expect(initBody).toContain("document.querySelector(cfg.articleSelector)");
  });

  // The component must read the stored admin settings at render time via
  // the public `config` route. Before the route existed it only ever saw
  // its hardcoded prop defaults, so changing style or displayMode in admin
  // had no effect on the rendered bar (Dec 6). Resolution order is:
  // explicit prop, stored setting, hardcoded default. The component cannot
  // be imported in vitest, so these check its source text.
  it("fetches stored settings from the config route at render time", async () => {
    const { readFileSync } = await import("node:fs");
    const { fileURLToPath } = await import("node:url");
    const componentPath = fileURLToPath(
      new URL("../astro/ReadingProgress.astro", import.meta.url),
    );
    const src = readFileSync(componentPath, "utf-8");
    expect(src).toContain("getPublicPluginApiRouteHandler");
    expect(src).toContain(
      "/_emdash/api/plugins/emdash-plugin-reading-progress-bar/config",
    );
    expect(src).toContain('"emdash-plugin-reading-progress-bar",');
    expect(src).toContain('"GET",');
    expect(src).toContain('"config",');
    // A failed fetch must fall back silently, never break the page.
    expect(src).toContain("stored = null");
  });

  it("resolves explicit props over stored settings over defaults", async () => {
    const { readFileSync } = await import("node:fs");
    const { fileURLToPath } = await import("node:url");
    const componentPath = fileURLToPath(
      new URL("../astro/ReadingProgress.astro", import.meta.url),
    );
    const src = readFileSync(componentPath, "utf-8");
    expect(src).toContain("styleProp ?? oneOf(stored?.style");
    expect(src).toContain("displayModeProp ??");
    expect(src).toContain("stored?.displayMode");
    expect(src).toContain("stored?.customLabel");
  });

  // In the floating vertical mode the percent text ("100%") was clipped:
  // the container was 3px wide with the text shifted by a translateX hack,
  // so it overflowed past the viewport edge (Dec 6). The container must
  // have a FIXED width so the track never moves as the digit count grows
  // ("5%" -> "100%" used to widen a fit-content container and shift the
  // bar sideways, Dec 7); the percent is centered inside that fixed box.
  // Full-width and pill modes place the percent inside/near the bar and
  // are unaffected.
  it("sizes the vertical container to a fixed width so the track never shifts", async () => {
    const { readFileSync } = await import("node:fs");
    const { fileURLToPath } = await import("node:url");
    const componentPath = fileURLToPath(
      new URL("../astro/ReadingProgress.astro", import.meta.url),
    );
    const src = readFileSync(componentPath, "utf-8");
    expect(src).not.toContain("translateX(calc(-50% + 2px))");
    const vertBlock = src.slice(src.indexOf(".rp--vert {"), src.indexOf(".rp--vert-left"));
    expect(vertBlock).not.toContain("width: fit-content;");
    expect(vertBlock).toContain("width: 32px;");
    expect(vertBlock).toContain("align-items: center;");
    const trackBlock = src.slice(src.indexOf(".rp--vert .rp-track {"), src.indexOf(".rp--vert .rp-fill"));
    expect(trackBlock).toContain("width: var(--rp-height);");
    expect(trackBlock).toContain("height: 140px;");
    // The percent fills the fixed box and centers inside it, so its
    // width can never move the container or overflow the viewport edge.
    const pctBlock = src.slice(src.indexOf(".rp--vert .rp-pct {"), src.indexOf("/* Floating pill"));
    expect(pctBlock).toContain("width: 100%;");
    expect(pctBlock).toContain("text-align: center;");
  });

  // Corner placements are PILLS (Dec 7): "top-right", "top-left",
  // "bottom-right", "bottom-left". The "right-top" / "left-top"
  // vertical corner bars from ded0b92f were removed before David ever
  // tested them — he corrected the idea to pills — and must not come back.
  it("places the four corner pills in their corners, and has no vertical corner bars", async () => {
    const { readFileSync } = await import("node:fs");
    const { fileURLToPath } = await import("node:url");
    const componentPath = fileURLToPath(
      new URL("../astro/ReadingProgress.astro", import.meta.url),
    );
    const src = readFileSync(componentPath, "utf-8");
    // No trace of the removed vertical corner bars anywhere.
    expect(src).not.toContain("right-top");
    expect(src).not.toContain("left-top");
    expect(src).not.toContain("rp--vert-rt");
    expect(src).not.toContain("rp--vert-lt");
    // Render-time classification: only right/left are vertical; all
    // four corners are pills, and the inline script agrees (pill fill
    // is by width, vertical fill by height).
    expect(src).toContain('floatingPosition === "top-right" ? "rp--pill-tr"');
    expect(src).toContain('floatingPosition === "top-left" ? "rp--pill-tl"');
    expect(src).toContain('floatingPosition === "bottom-left" ? "rp--pill-bl"');
    expect(src).toContain('cfg.floatingPosition === "top-right"');
    expect(src).toContain('cfg.floatingPosition === "top-left"');
    expect(src).toContain('cfg.floatingPosition === "bottom-left"');
    // Corner CSS: base .rp--pill is bottom-right; every other corner
    // class must set BOTH axes. The Dec 7 bug was .rp--pill-tl
    // overriding only top/bottom and never moving off the right edge,
    // so the "top left pill" rendered top-right.
    const trBlock = src.slice(src.indexOf(".rp--pill-tr {"), src.indexOf(".rp--pill-tl {"));
    expect(trBlock).toContain("top: 16px;");
    expect(trBlock).toContain("bottom: auto;");
    const tlBlock = src.slice(src.indexOf(".rp--pill-tl {"), src.indexOf(".rp--pill-bl {"));
    expect(tlBlock).toContain("top: 16px;");
    expect(tlBlock).toContain("bottom: auto;");
    expect(tlBlock).toContain("inset-inline-end: auto;");
    expect(tlBlock).toContain("inset-inline-start: 16px;");
    const blBlock = src.slice(src.indexOf(".rp--pill-bl {"), src.indexOf(".rp--pill .rp-track"));
    expect(blBlock).toContain("inset-inline-end: auto;");
    expect(blBlock).toContain("inset-inline-start: 16px;");
  });
});
