import { describe, expect, it } from "vitest";
import { matchesPaths, progressFor, shouldShow } from "../src/progress.js";

describe("progressFor", () => {
  it("is 0% at the top of the article", () => {
    // Article starts at page offset 200, 2000px tall, 800px viewport.
    expect(progressFor(200, 200, 2000, 800)).toBe(0);
    expect(progressFor(0, 200, 2000, 800)).toBe(0);
  });

  it("is 100% when the viewport bottom reaches the article bottom", () => {
    // Article 200..2200, viewport 800: scrollY 1400 puts the viewport
    // bottom exactly at the article bottom.
    expect(progressFor(1400, 200, 2000, 800)).toBe(100);
    expect(progressFor(2000, 200, 2000, 800)).toBe(100);
  });

  it("is 50% halfway through the scrollable distance", () => {
    // Scrollable distance is 2000 - 800 = 1200; halfway is scrollY 800.
    expect(progressFor(800, 200, 2000, 800)).toBe(50);
  });

  it("clamps below 0 and above 100", () => {
    expect(progressFor(-500, 200, 2000, 800)).toBe(0);
    expect(progressFor(99999, 200, 2000, 800)).toBe(100);
  });

  it("is 100% when the article fits entirely in the viewport", () => {
    expect(progressFor(0, 0, 500, 800)).toBe(100);
  });

  it("returns 0 for degenerate inputs", () => {
    expect(progressFor(0, 0, 0, 800)).toBe(0);
    expect(progressFor(0, 0, 2000, 0)).toBe(0);
    expect(progressFor(Number.NaN, 0, 2000, 800)).toBe(0);
  });
});

describe("shouldShow", () => {
  it("shows a tall article", () => {
    expect(shouldShow(2000, 600, 800)).toBe(true);
  });

  it("hides an article shorter than the minimum height", () => {
    expect(shouldShow(300, 600, 800)).toBe(false);
    expect(shouldShow(599, 600, 800)).toBe(false);
    // 600px article in a 500px viewport clears the minimum and overflows.
    expect(shouldShow(600, 600, 500)).toBe(true);
    // The same article in an 800px viewport fits entirely, so it hides.
    expect(shouldShow(600, 600, 800)).toBe(false);
  });

  it("hides an article shorter than the viewport", () => {
    expect(shouldShow(500, 0, 800)).toBe(false);
    expect(shouldShow(800, 0, 800)).toBe(false);
    expect(shouldShow(801, 0, 800)).toBe(true);
  });

  it("works without a viewport height", () => {
    expect(shouldShow(2000, 600)).toBe(true);
    expect(shouldShow(100, 600)).toBe(false);
  });
});

describe("matchesPaths", () => {
  it("matches everywhere when the setting is empty", () => {
    expect(matchesPaths("/anything", "")).toBe(true);
    expect(matchesPaths("/anything", "   ")).toBe(true);
    expect(matchesPaths("/posts/hello", "")).toBe(true);
  });

  it("matches a single prefix", () => {
    expect(matchesPaths("/posts/hello", "/posts/")).toBe(true);
    expect(matchesPaths("/blog/hello", "/posts/")).toBe(false);
    expect(matchesPaths("/posts", "/posts/")).toBe(false);
  });

  it("matches any of several comma-separated prefixes", () => {
    expect(matchesPaths("/blog/x", "/posts/, /blog/")).toBe(true);
    expect(matchesPaths("/posts/x", "/posts/, /blog/")).toBe(true);
    expect(matchesPaths("/other/x", "/posts/, /blog/")).toBe(false);
  });

  it("ignores empty entries in the list", () => {
    expect(matchesPaths("/posts/x", "/posts/,, ")).toBe(true);
  });
});
