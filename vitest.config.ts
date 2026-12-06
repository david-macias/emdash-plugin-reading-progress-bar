import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
  resolve: {
    // The plugin imports "emdash" for definePlugin. The real package pulls
    // in the whole CMS graph, so unit tests run against a small stub that
    // mimics definePlugin's passthrough shape instead (same approach as
    // emdash-plugin-bluesky).
    alias: {
      emdash: new URL("./tests/stubs/emdash.ts", import.meta.url).pathname,
    },
  },
});
