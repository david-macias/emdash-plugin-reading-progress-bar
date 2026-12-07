/**
 * Astro entry point (the "./astro" export).
 *
 * The component is exported by name for direct use in site templates:
 *
 *   import { ReadingProgress } from "emdash-plugin-reading-progress-bar/astro";
 *   <ReadingProgress />
 *
 * The .astro file is shipped as source under astro/ and compiled by the
 * host's Astro build; this file only re-exports it.
 */
import ReadingProgress from "../../astro/ReadingProgress.astro";
export { ReadingProgress };
export default ReadingProgress;
// EmDash statically imports `blockComponents` from every native plugin's
// ./astro entry (virtual:emdash/block-components), so this export must
// exist even though this plugin has no editor blocks: it is template-only,
// so the map stays empty.
export const blockComponents = {};
//# sourceMappingURL=index.js.map