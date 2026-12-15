import { defineConfig } from "astro/config";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const stub = (name) => fileURLToPath(new URL(`./stubs/${name}`, import.meta.url));

// The repo's top-level node_modules/cookie is 0.7.2 (hoisted from
// EmDash's express), which shadows the cookie 2.x Astro's prerenderer
// imports (parseCookie) in the bundled server entry and breaks the
// build. Point the harness build at Astro's own nested cookie.
const astroCookie = fileURLToPath(
  new URL("../node_modules/astro/node_modules/cookie/dist/index.js", import.meta.url),
);

// Minimal Astro site that renders the REAL component from ../../astro/.
// The emdash imports are stubbed (see stubs/) so the component runs on
// props alone, with no EmDash handler — its documented fallback path.
export default defineConfig({
  vite: {
    resolve: {
      alias: [
        { find: /^emdash$/, replacement: stub("emdash.mjs") },
        { find: /^emdash\/plugin-utils$/, replacement: stub("plugin-utils.mjs") },
        ...(existsSync(astroCookie)
          ? [{ find: /^cookie$/, replacement: astroCookie }]
          : []),
      ],
    },
  },
});
