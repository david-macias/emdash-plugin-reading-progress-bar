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
    expect(d.version).toBe("0.1.0");
    expect(d.version).toBe(PLUGIN_VERSION);
    expect(d.displayName).toBe("Reading Progress Bar");
    expect(d.capabilities).toEqual([]);
  });

  it("declares no routes, no cron, and no portable text blocks", () => {
    const d = def();
    expect(d.routes).toBeUndefined();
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
    expect(descriptor.version).toBe("0.1.0");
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

  // The component's showOnPaths prop default must be empty: single posts
  // live at /[slug], not /posts/, so a "/posts/" default kept the bar
  // hidden on every post on dmacias.org (Dec 6). The component cannot be
  // imported in vitest (it renders a .astro file), so this checks the
  // component source text, and tests/settings.test.ts covers the
  // DEFAULT_SETTINGS side of the same default.
  it("defaults showOnPaths to empty in the component", async () => {
    const { readFileSync } = await import("node:fs");
    const { fileURLToPath } = await import("node:url");
    const componentPath = fileURLToPath(
      new URL("../astro/ReadingProgress.astro", import.meta.url),
    );
    const src = readFileSync(componentPath, "utf-8");
    expect(src).toContain('showOnPaths = "",');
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
});
