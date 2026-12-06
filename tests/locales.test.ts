import { describe, expect, it } from "vitest";
import { getAriaLabel, LOCALES, primarySubtag } from "../src/locales.js";

describe("primarySubtag", () => {
  it("takes the primary subtag of a BCP 47 tag", () => {
    expect(primarySubtag("de-DE")).toBe("de");
    expect(primarySubtag("fr_FR")).toBe("fr");
    expect(primarySubtag("EN-us")).toBe("en");
    expect(primarySubtag("ja")).toBe("ja");
  });

  it("falls back to English for missing or blank languages", () => {
    expect(primarySubtag(null)).toBe("en");
    expect(primarySubtag(undefined)).toBe("en");
    expect(primarySubtag("")).toBe("en");
    expect(primarySubtag("   ")).toBe("en");
  });
});

describe("getAriaLabel", () => {
  it("returns the dictionary label for each supported language", () => {
    expect(getAriaLabel("en")).toBe("Reading progress");
    expect(getAriaLabel("de")).toBe("Lesefortschritt");
    expect(getAriaLabel("fr")).toBe("Progression de lecture");
    expect(getAriaLabel("es")).toBe("Progreso de lectura");
    expect(getAriaLabel("it")).toBe("Avanzamento lettura");
    expect(getAriaLabel("ja")).toBe("読書の進捗");
  });

  it("parses the primary subtag, so de-DE resolves to German", () => {
    expect(getAriaLabel("de-DE")).toBe("Lesefortschritt");
    expect(getAriaLabel("fr-CA")).toBe("Progression de lecture");
  });

  it("falls back to English for unknown languages", () => {
    expect(getAriaLabel("xx")).toBe("Reading progress");
    expect(getAriaLabel("pt-BR")).toBe("Reading progress");
    expect(getAriaLabel(null)).toBe("Reading progress");
  });

  it("lets a custom label override the dictionary", () => {
    expect(getAriaLabel("de", "My progress")).toBe("My progress");
    expect(getAriaLabel("de", "  My progress  ")).toBe("My progress");
  });

  it("ignores a blank custom label and uses the dictionary", () => {
    expect(getAriaLabel("de", "")).toBe("Lesefortschritt");
    expect(getAriaLabel("de", "   ")).toBe("Lesefortschritt");
    expect(getAriaLabel("de", null)).toBe("Lesefortschritt");
  });

  it("ships exactly the six documented locales", () => {
    expect(Object.keys(LOCALES).sort()).toEqual(["de", "en", "es", "fr", "it", "ja"]);
  });
});
