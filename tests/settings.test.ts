import { describe, expect, it } from "vitest";
import {
  DEFAULT_SETTINGS,
  normalizeColor,
  readSettings,
  SETTINGS_SCHEMA,
} from "../src/settings.js";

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
      showOnPaths: "",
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
    // Removed Dec 7: "right-top" / "left-top" were vertical corner bars
    // for one build and never reached a tested release. A stored value
    // of either must degrade safely to the default, not break the bar.
    expect(readSettings({ floatingPosition: "right-top" }).floatingPosition).toBe(
      "right",
    );
    expect(readSettings({ floatingPosition: "left-top" }).floatingPosition).toBe(
      "right",
    );
    expect(readSettings({ floatingPosition: "top-left" }).floatingPosition).toBe(
      "top-left",
    );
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
    expect(settings.showOnPaths).toBe("");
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

  it("adds a missing # to bare hex colors", () => {
    // Dec 7: David entered 6d28d9 without # and the bar never turned
    // purple — a bare hex string is not a valid CSS color, so the fill
    // went transparent. The # is optional in the admin field.
    expect(readSettings({ color: "6d28d9" }).color).toBe("#6d28d9");
    expect(readSettings({ color: "  6d28d9  " }).color).toBe("#6d28d9");
    expect(readSettings({ color: "fff" }).color).toBe("#fff");
    expect(readSettings({ color: "FFF" }).color).toBe("#FFF");
    expect(readSettings({ color: "6d28d980" }).color).toBe("#6d28d980");
    expect(readSettings({ color: "#6d28d9" }).color).toBe("#6d28d9");
    expect(readSettings({ color: "" }).color).toBe("");
    expect(readSettings({ color: "purple" }).color).toBe("purple");
    expect(readSettings({ color: "rgb(109, 40, 217)" }).color).toBe(
      "rgb(109, 40, 217)",
    );
    expect(readSettings({ color: "red" }).color).toBe("red");
  });

  it("accepts each plain color form", () => {
    // Hex, with and without #, all valid lengths.
    expect(normalizeColor("#fff")).toBe("#fff");
    expect(normalizeColor("#ffff")).toBe("#ffff");
    expect(normalizeColor("ffff")).toBe("#ffff");
    expect(normalizeColor("#6d28d9")).toBe("#6d28d9");
    expect(normalizeColor("#6d28d980")).toBe("#6d28d980");
    // Named colors, currentColor, transparent (case-insensitive).
    expect(normalizeColor("rebeccapurple")).toBe("rebeccapurple");
    expect(normalizeColor("DarkSlateGray")).toBe("DarkSlateGray");
    expect(normalizeColor("currentColor")).toBe("currentColor");
    expect(normalizeColor("transparent")).toBe("transparent");
    // Functional colors over the restricted character set.
    expect(normalizeColor("rgb(109, 40, 217)")).toBe("rgb(109, 40, 217)");
    expect(normalizeColor("rgba(109, 40, 217, 0.5)")).toBe(
      "rgba(109, 40, 217, 0.5)",
    );
    expect(normalizeColor("rgb(109 40 217 / 50%)")).toBe(
      "rgb(109 40 217 / 50%)",
    );
    expect(normalizeColor("hsl(262, 83%, 58%)")).toBe("hsl(262, 83%, 58%)");
    expect(normalizeColor("hsla(262deg 83% 58% / 0.5)")).toBe(
      "hsla(262deg 83% 58% / 0.5)",
    );
    // var(--name) with no fallback.
    expect(normalizeColor("var(--color-brand)")).toBe("var(--color-brand)");
    expect(normalizeColor("var( --accent_2 )")).toBe("var( --accent_2 )");
    // Empty stays empty (theme accent).
    expect(normalizeColor("")).toBe("");
    expect(normalizeColor("   ")).toBe("");
  });

  it("rejects CSS injection attempts and other non-colors", () => {
    // The confirmed exploit shape: semicolons adding declarations to
    // the root element's style attribute.
    expect(
      normalizeColor(
        "red; position: fixed; inset: 0; background: url(https://evil.example/x.png)",
      ),
    ).toBe("");
    expect(normalizeColor("#fff; background: red")).toBe("");
    expect(normalizeColor("red} body{display:none")).toBe("");
    expect(normalizeColor("url(https://evil.example/x.png)")).toBe("");
    expect(normalizeColor("expression(alert(1))")).toBe("");
    expect(normalizeColor('red" onmouseover="alert(1)')).toBe("");
    expect(normalizeColor("red'")).toBe("");
    // var() with a fallback could smuggle arbitrary values.
    expect(normalizeColor("var(--x, red; position: fixed)")).toBe("");
    expect(normalizeColor("var(--x, red)")).toBe("");
    expect(normalizeColor("var(--)")).toBe("");
    // Nested functions / identifiers inside rgb() are not plain colors.
    expect(normalizeColor("rgb(calc(1), 2, 3)")).toBe("");
    expect(normalizeColor("rgb(var(--r), 2, 3)")).toBe("");
    expect(normalizeColor("rgb(1,2,3); color: red")).toBe("");
    expect(normalizeColor("rgb(deg)")).toBe("");
    // Malformed hex and unknown keywords.
    expect(normalizeColor("#12345")).toBe("");
    expect(normalizeColor("#ggg")).toBe("");
    expect(normalizeColor("12345")).toBe("");
    expect(normalizeColor("notacolor")).toBe("");
    expect(normalizeColor("inherit")).toBe("");
    // Overlong values are rejected outright.
    expect(normalizeColor(`var(--${"a".repeat(80)})`)).toBe("");
    expect(normalizeColor("r".repeat(65))).toBe("");
    // Non-strings fall back too, via the settings route as well.
    expect(normalizeColor(42)).toBe("");
    expect(readSettings({ color: "red; inset: 0" }).color).toBe("");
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

  it("offers the four corner pills, not vertical corner bars", () => {
    const values = (SETTINGS_SCHEMA.floatingPosition as any).options.map(
      (o: any) => o.value,
    );
    expect(values).toEqual([
      "right",
      "left",
      "top-right",
      "top-left",
      "bottom-right",
      "bottom-left",
    ]);
    const labels = Object.fromEntries(
      (SETTINGS_SCHEMA.floatingPosition as any).options.map((o: any) => [o.value, o.label]),
    );
    expect(labels["top-right"]).toBe("Top right pill");
    expect(labels["top-left"]).toBe("Top left pill");
    expect(labels["bottom-right"]).toBe("Bottom right pill");
    expect(labels["bottom-left"]).toBe("Bottom left pill");
    expect(labels["right"]).toBe("Right edge");
    expect(labels["left"]).toBe("Left edge");
  });

  it("groups style-dependent fields by label prefix", () => {
    expect(SETTINGS_SCHEMA.position.label).toMatch(/^Full-width bar:/);
    expect(SETTINGS_SCHEMA.floatingPosition.label).toMatch(/^Floating bar:/);
    expect(SETTINGS_SCHEMA.height.label).toMatch(/^Bar:/);
    expect(SETTINGS_SCHEMA.color.label).toMatch(/^Bar:/);
  });

  // Conditional show/hide is NOT supported by EmDash's SettingField type
  // (verified Dec 7 against installed emdash 1.7.0: no visibleWhen /
  // dependsOn / showIf / condition / hidden anywhere in the package).
  // The schema therefore cannot hide fields per style; instead every
  // style-dependent field must say in its description when it applies.
  // These tests pin that fallback so a future edit cannot silently drop it.
  it("has no conditional-visibility keys on any field", () => {
    const forbidden = ["visibleWhen", "dependsOn", "showIf", "condition", "hidden"];
    for (const field of Object.values(SETTINGS_SCHEMA)) {
      for (const bad of forbidden) {
        expect(field as Record<string, unknown>).not.toHaveProperty(bad);
      }
    }
  });

  it("states in each description exactly when the setting applies", () => {
    expect(SETTINGS_SCHEMA.position.description).toMatch(/only applies when.*full-width/i);
    expect(SETTINGS_SCHEMA.floatingPosition.description).toMatch(
      /only applies when.*floating/i,
    );
    expect(SETTINGS_SCHEMA.height.description).toMatch(/only applies when a bar is shown/i);
    // Color applies to the percentage text too, including in
    // Percentage only mode (the help text used to claim otherwise).
    expect(SETTINGS_SCHEMA.color.description).toMatch(
      /applies to the bar and the percentage text, including in percentage only mode/i,
    );
  });

  it("says the # is optional in the color description", () => {
    expect(SETTINGS_SCHEMA.color.description).toMatch(/6d28d9 or #6d28d9/);
    expect(SETTINGS_SCHEMA.color.description).toMatch(/# is optional/);
  });

  it("keeps the showOnPaths default empty and warns about /posts/", () => {
    expect(DEFAULT_SETTINGS.showOnPaths).toBe("");
    expect(SETTINGS_SCHEMA.showOnPaths.description).toMatch(
      /leave empty to show it everywhere/i,
    );
    // Posts on dmacias.org live at /[slug], not /posts/ — a /posts/
    // default hid the bar on every post (Dec 6). The description must
    // say so plainly.
    expect(SETTINGS_SCHEMA.showOnPaths.description).toMatch(/\/posts\//);
    expect(SETTINGS_SCHEMA.showOnPaths.description).toMatch(/site root/);
  });
});
