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
export function progressFor(scrollY, articleTop, articleHeight, viewportHeight) {
    if (!Number.isFinite(scrollY) || !Number.isFinite(articleTop))
        return 0;
    if (!Number.isFinite(articleHeight) || articleHeight <= 0)
        return 0;
    if (!Number.isFinite(viewportHeight) || viewportHeight <= 0)
        return 0;
    // An article that fits entirely in the viewport is fully read.
    if (articleHeight <= viewportHeight)
        return 100;
    const scrollable = articleHeight - viewportHeight;
    const raw = ((scrollY - articleTop) / scrollable) * 100;
    return Math.round(Math.max(0, Math.min(100, raw)));
}
/**
 * Whether the bar should show at all. Hidden when the article is shorter
 * than the configured minimum (prevents a bar that jumps to 100% on short
 * posts) or when it fits entirely in the viewport.
 */
export function shouldShow(articleHeight, minArticleHeight, viewportHeight) {
    if (!Number.isFinite(articleHeight) || articleHeight < minArticleHeight)
        return false;
    if (viewportHeight !== undefined && articleHeight <= viewportHeight)
        return false;
    return true;
}
/**
 * Whether the current path matches the showOnPaths setting: a
 * comma-separated list of path prefixes. Empty (or all-whitespace) means
 * show everywhere the component is placed.
 */
export function matchesPaths(path, showOnPaths) {
    if (!showOnPaths || !showOnPaths.trim())
        return true;
    const prefixes = showOnPaths
        .split(",")
        .map((p) => p.trim())
        .filter((p) => p.length > 0);
    if (prefixes.length === 0)
        return true;
    return prefixes.some((prefix) => path.startsWith(prefix));
}
//# sourceMappingURL=progress.js.map