import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, readSettings, SETTINGS_SCHEMA } from "../src/settings.js";

describe("readSettings", () => {
  it("applies defaults when nothing is stored", () => {
    expect(readSettings(null)).toEqual({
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
    });
    expect(readSettings({})).toEqual(readSettings(null));
    expect(readSettings(undefined)).toEqual(readSettings(null));
  });

  it("keeps stored values", () => {
    expect(
      readSettings({
        style: "full",
        position: "bottom",
        floatingPosition: "left",
        displayMode: "percent",
        height: 4,
        color: "#6d28d9",
        articleSelector: "main",
        showOnPaths: "/blog/",
        minArticleHeight: 400,
        customLabel: "My progress",
      }),
    ).toEqual({
      style: "full",
      position: "bottom",
      floatingPosition: "left",
      displayMode: "percent",
      height: 4,
      color: "#6d28d9",
      articleSelector: "main",
      showOnPaths: "/blog/",
      minArticleHeight: 400,
      customLabel: "My progress",
    });
  });

  it("defaults the floating style and rejects unknown values", () => {
    expect(readSettings({}).style).toBe("floating");
    expect(readSettings({ style: "full" }).style).toBe("full");
    expect(readSettings({ style: "sideways" }).style).toBe("floating");
    expect(readSettings({ style: 42 }).style).toBe("floating");
    expect(readSettings({ floatingPosition: "bottom-right" }).floatingPosition).toBe(
      "bottom-right",
    );
    expect(readSettings({ floatingPosition: "center" }).floatingPosition).toBe("right");
    expect(readSettings({ displayMode: "bar" }).displayMode).toBe("bar");
    expect(readSettings({ displayMode: "percent" }).displayMode).toBe("percent");
    expect(readSettings({ displayMode: "everything" }).displayMode).toBe("bar+percent");
    expect(readSettings({ position: "bottom" }).position).toBe("bottom");
    expect(readSettings({ position: "left" }).position).toBe("top");
  });

  it("clamps numbers and falls back on wrong types", () => {
    const settings = readSettings({
      height: 99,
      minArticleHeight: -5,
      color: 42,
      articleSelector: 42,
      showOnPaths: 42,
      customLabel: 42,
    });
    expect(settings.height).toBe(4);
    expect(settings.minArticleHeight).toBe(0);
    expect(settings.color).toBe("");
    expect(settings.articleSelector).toBe("article");
    expect(settings.showOnPaths).toBe("/posts/");
    expect(settings.customLabel).toBe("");
    expect(readSettings({ height: 1 }).height).toBe(2);
    expect(readSettings({ height: "3" }).height).toBe(3);
    expect(readSettings({ minArticleHeight: 99999 }).minArticleHeight).toBe(5000);
  });

  it("trims string settings but keeps showOnPaths spacing for parsing", () => {
    expect(readSettings({ color: "  #111  " }).color).toBe("#111");
    expect(readSettings({ articleSelector: "  main  " }).articleSelector).toBe("main");
    expect(readSettings({ articleSelector: "   " }).articleSelector).toBe("article");
  });
});

describe("SETTINGS_SCHEMA", () => {
  it("declares every default key and only those keys", () => {
    expect(Object.keys(SETTINGS_SCHEMA).sort()).toEqual(
      Object.keys(DEFAULT_SETTINGS).sort(),
    );
  });

  it("carries the defaults in the schema", () => {
    expect(SETTINGS_SCHEMA.style.default).toBe("floating");
    expect(SETTINGS_SCHEMA.floatingPosition.default).toBe("right");
    expect(SETTINGS_SCHEMA.displayMode.default).toBe("bar+percent");
    expect(SETTINGS_SCHEMA.height.default).toBe(3);
    expect(SETTINGS_SCHEMA.minArticleHeight.default).toBe(600);
  });
});
