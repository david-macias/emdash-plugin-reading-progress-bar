/**
 * Config loader tests: loadConfig() reads every settings key from the
 * store and applies defaults defensively, so the public `config` route
 * (and therefore the rendered component) always sees a complete,
 * valid settings object.
 */
import { describe, expect, it } from "vitest";
import { loadConfig } from "../src/config.js";
import { makeCtx } from "./helpers.js";

describe("loadConfig", () => {
  it("returns the stored settings", async () => {
    const ctx = makeCtx({
      settings: { style: "full", displayMode: "bar", height: 2, color: "#6d28d9" },
    });
    const settings = await loadConfig(ctx);
    expect(settings.style).toBe("full");
    expect(settings.displayMode).toBe("bar");
    expect(settings.height).toBe(2);
    expect(settings.color).toBe("#6d28d9");
    expect(settings.floatingPosition).toBe("right");
  });

  it("applies defaults when the store is empty", async () => {
    const settings = await loadConfig(makeCtx({}));
    expect(settings).toEqual({
      style: "floating",
      position: "top",
      floatingPosition: "right",
      displayMode: "bar+percent",
      height: 3,
      color: "",
      articleSelector: "article",
      showOnPaths: "",
      minArticleHeight: 600,
      customLabel: "",
    });
  });

  it("falls back to defaults on wrong-typed values", async () => {
    const ctx = makeCtx({
      settings: { style: "sideways", floatingPosition: "middle", minArticleHeight: "tall" },
    });
    const settings = await loadConfig(ctx);
    expect(settings.style).toBe("floating");
    expect(settings.floatingPosition).toBe("right");
    expect(settings.minArticleHeight).toBe(600);
  });

  it("a failing read for one key does not fail the whole load", async () => {
    const ctx = makeCtx({ settings: { style: "full" } });
    ctx.settings.get = (async (key: string): Promise<unknown> => {
      if (key === "style") throw new Error("store unavailable");
      return ctx.settingsStore.has(key) ? ctx.settingsStore.get(key) : null;
    }) as typeof ctx.settings.get;
    const settings = await loadConfig(ctx);
    expect(settings.style).toBe("floating");
    expect(settings.displayMode).toBe("bar+percent");
  });
});
