# emdash-plugin-reading-progress-bar

A tiny floating reading progress bar for EmDash sites. No tracking.

**Status: v0.1.4. Built for EmDash 1.5.x, 1.6.x, 1.7.x and 1.8.x. Requires Astro 6.1.6 or later.**

One Astro component plus one tiny inline script. One public `config` route serves the stored admin settings to the component at render time, so changes in admin take effect on the next page render. No database, no cron, no network calls to third parties, no cookies, no analytics. The bar measures the article, not the whole page, so a tall footer or sidebar cannot report the reader as finished while paragraphs remain.

## What it looks like

By default the bar floats: a thin vertical bar on the right edge of the viewport, with the percentage underneath it. It stays with the reader as they scroll, because it is `position: fixed`.

![Floating vertical bar on the right edge of an article, halfway through](https://raw.githubusercontent.com/david-macias/emdash-plugin-reading-progress-bar/main/docs/floating-right.png)

*Default: floating vertical bar on the right edge, halfway through an article.*

- **Floating, right edge (default):** vertical bar, 3px wide by default, 140px tall, centered on the right edge, fill grows top to bottom.
- **Floating, left edge:** same, on the left edge.
- **Floating pill, in any corner:** a small pill with a mini bar and percentage inside. Top right, top left, bottom right, and bottom left are all available.
- **Full-width bar:** the classic 3px bar pinned to the top or bottom edge of the page.

![Floating pill in the top-right corner of an article, halfway through](https://raw.githubusercontent.com/david-macias/emdash-plugin-reading-progress-bar/main/docs/pill-top-right.png)

*Floating pill in the top-right corner. Any corner works.*

![Full-width bar pinned to the top edge of an article, halfway through](https://raw.githubusercontent.com/david-macias/emdash-plugin-reading-progress-bar/main/docs/full-width-top.png)

*Full-width bar pinned to the top edge. The bottom edge works too.*

On screens narrower than 640px a vertical edge bar becomes a bottom-right pill, so it never overlaps narrow article text. The percentage text sits in a fixed-width box under the vertical bar, so the bar never shifts sideways as the digits grow from `5%` to `100%`.

## What it does not do

- No reading time, word count, or minutes left. Reading time is a separate, crowded job.
- No scroll-depth analytics or read-rate tracking. Nothing is sent anywhere.
- No per-post progress persistence or resume.
- No admin dashboard widget or charts.

## Install

```bash
pnpm add emdash-plugin-reading-progress-bar
```

In `astro.config.mjs`:

```ts
import { readingProgressBarPlugin } from "emdash-plugin-reading-progress-bar";

export default defineConfig({
  integrations: [emdash({ plugins: [readingProgressBarPlugin()] })],
});
```

In the post template (for example `src/pages/[slug].astro` or the single-post layout):

```astro
---
import { ReadingProgress } from "emdash-plugin-reading-progress-bar/astro";
---
<ReadingProgress />
```

No data to migrate, no API key, no redeploy of content. Uninstall by removing the component and the plugin line; no data is left behind, because none was ever created.

## Settings

Open Plugins > Reading Progress Bar in the EmDash admin. All labels are in English in v1. EmDash does not support hiding settings based on another setting, so every field is always shown; each one says in its help text when it applies.

| Setting | Default | Notes |
|---|---|---|
| Bar style | `floating` | `full` (full-width edge bar) or `floating` (floating bar or pill). |
| Full-width bar: position | `top` | Only used when the style is full-width. `top` or `bottom`. |
| Floating bar: placement | `right` | `right`, `left`, `top-right`, `top-left`, `bottom-right`, or `bottom-left`. `right` / `left` are vertical edge bars; the four corners are pills. Only used when the style is floating. |
| What to show | `bar+percent` | `bar` (bar only), `bar+percent` (bar plus percentage), or `percent` (percentage only). |
| Bar: thickness (px) | `3` | 2-4. Only applies when a bar is shown. |
| Bar: color | (empty) | A CSS color, e.g. `6d28d9` or `#6d28d9` — the `#` is optional. Named colors, `rgb()`/`hsl()` and `var(--name)` also work; anything else is ignored and the theme accent color is used. Empty means the theme accent color. Applies to the bar and the percentage text, including in percentage-only mode. |
| Article selector | `article` | CSS selector for the element progress is measured against. |
| Show on paths | (empty) | Comma-separated path prefixes, e.g. `/blog/,/news/`. Empty means everywhere the component is placed. Only set a prefix such as `/posts/` if your posts actually live under that path: on dmacias.org posts live at the site root, so `/posts/` would hide the bar on every post. |
| Minimum article height (px) | `600` | Hide the bar when the article is shorter than this, so short posts do not get a bar that jumps straight to 100%. |
| Custom aria label | (empty) | Overrides the translated screen-reader label. |

Props on the component itself override the settings for that page, for example `<ReadingProgress displayMode="bar" />`. All props are optional.

Notes: progress is measured against the first element matching the article selector. A sticky header can cover a top full-width bar; the bottom position or the floating style avoids that. Progress is based on article geometry, with no header offset correction in v1.

## Languages

The only reader-facing string is the screen-reader label. It is picked from `<html lang>` automatically: English, German, French, Spanish, Italian, and Japanese are included, with English as the fallback. Set a custom aria label in settings to override it. Admin settings labels stay in English in v1; translating them would need a custom React settings page, which would break the small scope.

## Accessibility

- `role="progressbar"` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, and `aria-valuetext` (for example `42%`). The percentage text is visual only; screen readers read the aria value.
- No live region, so the percentage is queryable on demand instead of announced on every scroll.
- `prefers-reduced-motion` disables the fill transition. Hidden in print. In RTL pages the fill anchors at inline-start, so a full-width bar fills from the right.
- The default theme-accent color should meet 3:1 contrast against the page background for non-text UI; a custom color should meet the same bar.

## Performance

- JavaScript: one inline script, no dependencies, no network requests, no storage. Passive scroll listener plus `requestAnimationFrame` throttling and a `ResizeObserver` on the article, so content that grows after load (images, embeds) does not freeze the bar.
- CSS: inline in the component, no external file.
- No layout shift: fixed position, and the fill animates inside its own track, so article content never reflows.

## Development

```bash
npm install
npm run build    # tsc
npm test         # vitest run
npm run test:e2e # Playwright: all 24 style combinations + targeted cases
                 # in Chromium, Firefox, and WebKit (see e2e/README.md)
```

## License

MIT. See [LICENSE](LICENSE).
