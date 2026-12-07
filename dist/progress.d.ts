/**
 * Pure progress math. No DOM in this file, so it is unit-testable.
 *
 * Progress is article-scoped: 0% when the top of the article is at the
 * top of the viewport, 100% when the bottom of the viewport reaches the
 * bottom of the article. Header, footer, and sidebar do not count.
 */
/**
 * Reading progress as an integer 0-100.
 *
 * @param scrollY - window.scrollY (page offset of the viewport top).
 * @param articleTop - page offset of the top of the article element.
 * @param articleHeight - height of the article element in px.
 * @param viewportHeight - window.innerHeight in px.
 */
export declare function progressFor(scrollY: number, articleTop: number, articleHeight: number, viewportHeight: number): number;
/**
 * Whether the bar should show at all. Hidden when the article is shorter
 * than the configured minimum (prevents a bar that jumps to 100% on short
 * posts) or when it fits entirely in the viewport.
 */
export declare function shouldShow(articleHeight: number, minArticleHeight: number, viewportHeight?: number): boolean;
/**
 * Whether the current path matches the showOnPaths setting: a
 * comma-separated list of path prefixes. Empty (or all-whitespace) means
 * show everywhere the component is placed.
 */
export declare function matchesPaths(path: string, showOnPaths: string): boolean;
//# sourceMappingURL=progress.d.ts.map