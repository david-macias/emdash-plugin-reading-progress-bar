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
export declare const blockComponents: {};
//# sourceMappingURL=index.d.ts.map