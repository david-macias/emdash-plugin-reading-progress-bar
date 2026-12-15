# emdash-plugin-reading-progress-bar - Full Spec v0.1.0

## 1. Overview

A tiny, free, MIT native EmDash plugin that shows a reading progress bar on post pages.

One Astro component plus one small script. No backend, no database, no cron, no network calls, no cookies, no tracking, no analytics.

- Package name: `emdash-plugin-reading-progress-bar`
- Version: 0.1.0
- License: MIT
- Author: David Macias
- Repo: `david-macias/emdash-plugin-reading-progress-bar` (to create)
- Location (local): `~/workspace/emdash-plugin-reading-progress-bar/`
- Peer: `emdash: 1.5.x || 1.6.x || 1.7.x` (same range as emdash-plugin-bluesky 1.0.10)
- Format: native (not sandboxed). Native is required because the plugin ships an Astro render component. This matches emdash-plugin-bluesky. It distributes via npm, not via the official registry. Discovery via awesome-emdash, EmDash Bits, emdashcmseverything.com, and dmacias.org.

## 2. Problem and audience

Long posts give readers no sense of how much is left. WordPress has dozens of reading progress plugins. EmDash has no standalone one.

Checked Dec 5, 2026:
- Reading time alone is crowded (Mason James, @plugdash/readtime, LLL Reading Time, render-time version on EmDash Bits).
- Share buttons are crowded (official registry Share Buttons, Mason James Social Sharing, @plugdash/sharepost).
- Table of contents, related posts, footnotes, breadcrumbs, author box are all covered.
- Progress bars only exist inside big builders (EmVB lists a Progress bar element among 73 elements; NuuStudio lists a Reading Progress Bar as part of its system). No tiny standalone plugin exists.

Audience: solo bloggers and small publications on EmDash who want a 3px bar and nothing else.

## 3. Principles

1. Small. Target under 200 lines of source, excluding tests and README. One component, one script, one locales file.
2. No tracking. No beacon, no fetch, no cookie, no localStorage, no server log.
3. Article-scoped. Progress is measured against the article element, not the whole document, so a tall footer or sticky sidebar cannot report the reader as finished while paragraphs remain.
4. No layout shift. Fixed position, transform only.
5. Accessible by default. See section 7.
6. No reading time in v1. Reading time is a crowded, separate job. Do not bundle it.
7. Settings stay in English in v1. Reader-facing strings are translated. See section 8 for why.

## 4. Non-goals for v1

- Reading time, word count, minutes left.
- Scroll-depth analytics or read-rate tracking.
- Per-post progress persistence or resume.
- Multiple bars on one page.
- Admin dashboard widget or charts.
- Custom React admin page.
- Paid tier. Free only.

Future ideas, explicitly deferred: optional percent text, optional minutes-left text (disabled by default), per-post hide flag.

## 5. Architecture

Mirrors emdash-plugin-bluesky 1.0.10, minus network, cron, and KV. One
public route (`config`) serves the stored admin settings to the component,
following Bluesky's `feed` route pattern — without it, admin changes had
no effect on the rendered bar (Dec 6).

```
emdash-plugin-reading-progress-bar/
  package.json
  tsconfig.json
  vitest.config.ts
  README.md
  LICENSE
  icon.svg
  src/
    index.ts          # descriptor factory: readingProgressBarPlugin()
    plugin.ts         # definePlugin, settings seeding on install, config route
    config.ts         # admin settings loader for the config route
    constants.ts      # PLUGIN_ID, PLUGIN_VERSION
    settings.ts       # settings type, defaults, schema, defensive reader
    locales.json      # aria label translations, see section 8
    progress.ts       # pure progress math, exported for tests
  astro/
    ReadingProgress.astro  # bar markup + inline script + styles; fetches stored settings via the config route
  tests/
    progress.test.ts
    settings.test.ts
    locales.test.ts
  dist/               # built output, tsc
```

### 5.1 Descriptor

From `src/index.ts`, same contract as Bluesky:

```ts
import { readingProgressBarPlugin } from "emdash-plugin-reading-progress-bar";

export default defineConfig({
  integrations: [
    emdash({ plugins: [readingProgressBarPlugin()] }),
  ],
});
```

Descriptor:
- id: `emdash-plugin-reading-progress-bar`
- format: `native`
- entrypoint: package root
- componentsEntry: `emdash-plugin-reading-progress-bar/astro`
- capabilities: none. No `network:request`, no `content:read`, no storage. This is a deliberate selling point and must be stated in the README.

### 5.2 Plugin definition

From `src/plugin.ts`, using `definePlugin` from `emdash`:

- id, displayName "Reading Progress", description "A tiny reading progress bar for post pages. No tracking."
- version 0.1.0
- capabilities: `[]`
- hooks: `plugin:install` only. Seed settings defaults into the settings store, because EmDash renders schema defaults in the admin form but does not write them to the store. Same belt-and-suspenders pattern as Bluesky: `plugin:install` seeds, `readSettings()` still applies defaults defensively.
- routes: one public route, `config` (GET, no caching). Its handler loads the stored settings via `loadConfig()` in `src/config.ts` (per-key `ctx.settings.get`, then `readSettings()` for defaults) and returns them; the runtime wraps the response in `{ success, data }`. The component fetches this at render time via `getPublicPluginApiRouteHandler`, following Bluesky's `feed` route pattern. This is what makes admin changes take effect: before the route existed (Dec 6) the component only ever saw its hardcoded prop defaults, so changing style or displayMode in admin changed nothing on the page.
- No `plugin:activate`, no `plugin:deactivate`, no `cron`.
- admin: `settingsSchema` only. No portableTextBlocks in v1. Placement is by template, not by editor block. This keeps the plugin small and avoids a block that editors could insert twice.

## 6. Settings

Six settings only. All read through a defensive `readSettings()` that clamps numbers and falls back to defaults on missing, null, or wrong-typed values.

| Key | Type | Default | Range / options | Notes |
|---|---|---|---|---|
| style | select | floating | full, floating | Full-width bar or floating bar. Floating is the default. |
| position | select | top | top, bottom | For full style only. Fixed bar at top or bottom of viewport. |
| floatingPosition | select | right | right, left, top-right, top-left, bottom-right, bottom-left | For floating style only. Right/left are vertical edge bars, centered vertically (default: right). The four corners are pills with a mini bar and percentage inside. (Dec 7: `right-top` / `left-top` vertical corner bars were removed before testing — David corrected the idea to corner pills. A stored `right-top` / `left-top` falls back to the default.) |
| displayMode | select | bar+percent | bar, bar+percent, percent | What to show: bar only, bar plus percentage text, or percentage text only. In `percent` mode the height setting does nothing; the color setting still applies to the percentage text. |
| height | number | 3 | 2-4 px | Bar thickness in px. Only applies when a bar is shown. |
| color | string | (empty = theme accent) | CSS color or empty | Empty means use `var(--color-brand, currentColor)`. A set value overrides it. Applies to the bar and the percentage text, including in `percent` mode. The `#` is optional: a bare hex value (`6d28d9`) is normalized to `#6d28d9` by `readSettings()` (Dec 7 — a bare hex string is not a valid CSS color, so the fill went transparent and the bar never showed the color). |
| articleSelector | string | article | CSS selector | Element progress is measured against. Default `article`. |
| showOnPaths | string | (empty = everywhere) | comma-separated path prefixes | Only show when the page path starts with one of these. Empty means show everywhere the component is placed. Only set a prefix such as `/posts/` if posts actually live under that path: on dmacias.org posts live at the site root (`/[slug]`), so `/posts/` would hide the bar on every post. |
| minArticleHeight | number | 600 | 0-5000 px | Hide the bar when the article is shorter than this. Prevents a bar that jumps to 100% on short posts. Default 600. |
| customLabel | string | (empty) | any text | Overrides the translated aria label. Empty means use the locale dictionary. |

Admin labels are English only in v1. See section 8.

Conditional settings: EmDash's `SettingField` type does NOT support
conditional show/hide (verified Dec 7 against installed emdash 1.7.0
`src/plugins/types.ts`: the union is only type/label/description/
default/min/max/options/multiline/placeholder — no `visibleWhen`,
`dependsOn`, `showIf`, `condition`, or `hidden` anywhere in the package,
and the Bluesky plugin has no precedent). The admin form therefore always
shows every field. Instead the form is ordered style-first (style, then
what to show, then the settings for that style), style-dependent labels
carry their grouping ("Full-width bar: …", "Floating bar: …", "Bar: …"),
and every style-dependent field says in its description exactly when it
applies; the component ignores fields that do nothing in the current mode.
Tests in `tests/settings.test.ts` pin both the absence of conditional keys
and the wording of those descriptions.

Admin form freshness (diagnosed Dec 7, corrected same day): the form is
NOT snapshotted at install. The schema is resolved live from the deployed
plugin definition on every settings request (emdash
`src/api/handlers/plugin-settings.ts`, `getPluginSettingsSchema`), the
settings API answers `Cache-Control: private, no-store` (emdash
`src/api/error.ts`, `API_CACHE_HEADERS`), and the admin SPA renders it in
schema key order (`Object.entries`, @emdash-cms/admin
`src/components/PluginSettings.tsx`). The SPA's React Query cache is
in-memory only — `staleTime` 1 minute, no query persister, no
localStorage/IndexedDB persistence of query data anywhere in the admin
bundles — so a plain page reload always fetches the current schema; a
hard refresh is NOT needed. (An earlier note said hard-refresh; that was
wrong.) If the form still looks unchanged after a reload, the cause is
almost certainly timing: the redeploy had not finished yet when the admin
was opened — Dec 7, the site push itself took ~2 minutes, so the build
only started ~11:09:30 and David looked at 11:15, ~5 minutes in, inside
the normal build window. The other half is that the changes are subtle:
same 10 fields, only one field moved, labels only slightly regrouped, so
at a glance the form looks the same. No reinstall or re-seed is needed,
and no code change can force a running SPA tab to reload.

## 7. Component and script behavior

### 7.1 Component: `astro/ReadingProgress.astro`

Props (all optional). Resolution order for every setting: an explicit prop
wins, then the stored admin setting (fetched at render time from the
public `config` route), then the hardcoded default. A failed fetch falls
back silently to the defaults and never breaks the page.

- `position`, `height`, `color`, `articleSelector`, `minArticleHeight`, `label`

Vertical floating bar: the container is `width: fit-content` with the
track centered, so the percentage text ("100%") is never clipped; the
track itself stays `--rp-height` wide and 140px tall. (Dec 6: the container
was 3px wide with a translateX hack, so "100%" overflowed past the
viewport edge.)

Renders:
```html
<div class="rp-bar" role="progressbar" aria-label="Reading progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="0% read" hidden>
  <div class="rp-fill"></div>
</div>
```

- The outer bar is `position: fixed`, `inset-inline-start: 0`, top or bottom per setting, full width, height per setting, transparent track, `pointer-events: none`, `z-index` high but below modals, `display: none` in print via `@media print`.
- The fill uses `transform: scaleX(progress)` with `transform-origin: inline-start`, so RTL flips correctly without extra code.
- The component is `hidden` until the script confirms the article exists and is tall enough. No flash of a 0% bar on pages without an article.
- No external CSS file. Styles are inline in the component, under 30 lines, using CSS variables so themes can override without forking.

### 7.2 Script: `src/progress.ts` + inline script in the Astro component

Pure function, exported for tests:

```ts
export function progressFor(scrollY: number, articleTop: number, articleHeight: number, viewportHeight: number): number
// Returns 0-100, clamped. 0 when scrollY is at or above articleTop.
// 100 when the bottom of the viewport reaches or passes the bottom of the article.
```

Runtime behavior:
1. On load, find `document.querySelector(articleSelector)`. If none, stay hidden and do nothing.
2. Measure article top (page offset) and height. If height < `minArticleHeight`, stay hidden.
3. On scroll (passive listener) and resize, schedule one `requestAnimationFrame` update. No update per frame, no layout thrash.
4. Use `ResizeObserver` on the article so content that grows after load (images, embeds) does not freeze the bar at a stale height.
5. Set `aria-valuenow` (integer 0-100) and `aria-valuetext` (e.g. "42% read") on change only, not on every frame. Do not announce every percent to screen readers. The progressbar role is present but not live; screen readers can query it on demand.
6. If `prefers-reduced-motion: reduce` is set, do not animate the fill. Set `scaleX` directly with no transition.
7. No fetch, no beacon, no storage. The script is under 2 KB unminified, under 1 KB gzipped, no dependencies.

### 7.3 Edge cases

- Short article: hidden, per `minArticleHeight`.
- No article element: hidden, no error.
- Article shorter than viewport: hidden.
- Multiple articles on a page: use the first match. Document this. v1 does not support multiple bars.
- Sticky header: no offset correction in v1. Progress is based on article geometry, not header height. A sticky header covering the bar is a theme issue; document that top position may sit under a sticky header and bottom position avoids it.
- Dark mode: color inherits from theme accent, no separate dark value needed. If a custom color is set, it is used in both modes.
- Print: hidden.

## 8. Multi-language support

Scope: reader-facing strings only. That is one string in v1: the aria label.

EmDash admin itself uses Lingui with PO files, one per locale, and falls back to English when a translation is empty. That full pipeline is too heavy for a 1 KB bar. Do not add Lingui extraction to this plugin.

Instead, ship `src/locales.json`:

```json
{
  "en": "Reading progress",
  "de": "Lesefortschritt",
  "fr": "Progression de lecture",
  "es": "Progreso de lectura",
  "it": "Avanzamento lettura",
  "ja": "読書の進捗"
}
```

Rules:
- Auto-pick from `<html lang>`. Take the primary subtag (`de-DE` -> `de`). Fallback to `en` when missing.
- `customLabel` setting overrides the dictionary when non-empty.
- `aria-valuetext` is numeric ("42% read" / "42 % gelesen" is not needed in v1). Keep the valuetext format as `{n}%` in v1 to avoid plural and word-order work. The aria label carries the language. If a locale needs a translated valuetext, add it in v1.1 with a second dictionary key.
- Dates are not used. No date formatting is needed.
- Settings labels and descriptions stay in English in v1. EmDash docs note that settings labels render as declared, and if those strings must change with the admin locale, you need a custom React settings page instead. That would break the small scope. Document this tradeoff in the README and revisit only if translators ask for it.
- RTL: fill origin is `inline-start`, bar is full width, no text direction work needed beyond that.

Test: locale fallback (unknown lang -> en), primary subtag parsing, custom label override, RTL fill origin.

## 9. Accessibility

- `role="progressbar"`, `aria-valuemin="0"`, `aria-valuemax="100"`, `aria-valuenow`, `aria-valuetext`.
- Label is the translated aria label from section 8.
- Color contrast: the bar is decorative progress, not text, but the default accent must meet 3:1 against the page background for non-text UI. Document that a custom color should meet the same bar.
- Reduced motion: no smooth transition when `prefers-reduced-motion: reduce`.
- Keyboard: no focusable element, no keyboard trap.
- Screen reader: no live region, no announcement spam. Progress is queryable, not announced continuously.

## 10. Performance budget

- JS: under 2 KB unminified, under 1 KB gzipped, zero dependencies.
- CSS: under 1 KB, inline, no external file.
- No network requests, no images, no fonts.
- No layout shift: fixed position, transform only, `content-visibility` not needed.
- No effect on Largest Contentful Paint or Cumulative Layout Shift when hidden or shown.

## 11. Testing

Vitest, same setup as Bluesky (`vitest run`).

Unit tests:
- `progress.test.ts`: 0% at article top, 100% at article bottom, clamped below 0 and above 100, short article returns hidden, viewport taller than article returns hidden.
- `settings.test.ts`: defaults applied on null/missing/wrong types, numbers clamped to ranges, select values validated, empty color falls back to theme accent.
- `locales.test.ts`: `de-DE` -> `de`, unknown locale -> `en`, custom label overrides dictionary, RTL locale does not change fill math.

Manual checks (dogfood on dmacias.org):
- Long post (e.g. Bluesky plugin announcement): bar fills smoothly top to bottom, reaches 100% at last line.
- Short post: bar hidden.
- Page without article (homepage): bar hidden, no console error.
- Widths 479, 886, 1280, 1919: bar spans full width, no overflow.
- Dark mode (OS dark): bar visible.
- Reduced motion on: bar jumps, no transition.
- RTL test page if available, or forced `dir="rtl"`: fill starts from right.

## 12. Install and use (site owner)

1. `pnpm add emdash-plugin-reading-progress-bar` (or `npm install`)
2. In `astro.config.mjs`:
```ts
import { readingProgressBarPlugin } from "emdash-plugin-reading-progress-bar";
export default defineConfig({
  integrations: [
    emdash({ plugins: [readingProgressBarPlugin()] }),
  ],
});
```
3. In the post template (e.g. `src/pages/[slug].astro` or the single-post layout):
```astro
---
import ReadingProgress from "emdash-plugin-reading-progress-bar/astro";
---
<ReadingProgress />
```
4. Optional: open Plugins > Reading Progress in admin and set position, height, color, paths, minimum height, custom label.
5. No redeploy of data, no migration, no API key.

Uninstall: remove the component and the plugin line. No data to clean up, no database tables created.

## 13. Distribution

- npm: `emdash-plugin-reading-progress-bar`, MIT, keywords: `emdash`, `emdash-plugin`, `reading-progress`, `progress-bar`, `astro`, `cms`
- README: what it does, what it does not do, install steps, settings table, i18n note, accessibility note, performance budget.
- Listings: awesome-emdash PR, EmDash Bits, emdashcmseverything.com. Not the official registry (native plugins cannot be listed there; same as Bluesky).
- Announcement: short post on dmacias.org, dogfooding the plugin on that post, plus LinkedIn / X / Bluesky after David approves copy. Nothing posts without approval.

## 14. Dogfood plan (dmacias.org)

1. Install 0.1.0 on dmacias.org (site commit, pinned version).
2. Place `<ReadingProgress />` in the single-post template only, not homepage or archive.
3. Verify on a long post and a short post, light and dark, desktop and mobile.
4. Publish to npm only after dogfood passes.
5. Keep Bluesky plugin installed alongside; the two plugins must not conflict (different ids, no shared settings keys).

## 15. Open decisions for David (before build)

1. Name: `emdash-plugin-reading-progress-bar` (updated Dec 5 per your note: progress alone was not specific enough). Keep the `emdash-plugin-` prefix to match Bluesky.
2. Default position: top (recommended, familiar) vs bottom.
3. Default color: empty = theme accent (recommended) vs a fixed purple/blue.
4. Default paths: empty = everywhere the component is placed (changed Dec 6: single posts live at `/[slug]`, not `/posts/`, so a `/posts/` default hid the bar on dmacias.org).
5. Default minimum height: 600 px (recommended) vs 400 px.
6. Repo visibility: public (recommended, like Bluesky) vs private until 0.1.0 is tested.

No other decisions block v1. All other scope is fixed by this spec.

## 16. Floating variant (added Dec 5 per David's question)

Yes, doable and still small. Same progress math, same script, only CSS positioning changes.

- New setting `style`: `floating` (default, per David Dec 5) or `full` (full-width top/bottom bar as in section 7).
- When `style` is `floating`, new setting `floatingPosition` (default `right`):
  - `right` (recommended default for floating): vertical bar, fixed right edge, centered vertically, 4px wide, 140px tall, fill grows top to bottom.
  - `left`: same, left edge.
  - `top-right`, `top-left`, `bottom-right`, `bottom-left`: pills, fixed in the named corner, mini bar plus percent text inside. (Dec 7: `right-top` / `left-top` vertical corner bars were added, then removed before testing — David corrected the idea to corner pills. The top-left pill CSS had a real bug at the time: `.rp--pill-tl` overrode only top/bottom and never moved the pill off the right edge, so it rendered top-right. Every corner class now sets both axes.)
  - `top` full-width remains available for comparison, but is not a floating position.
- Vertical bar layout (Dec 6-7): the container is a fixed 32px wide, so the
  percentage text can never move the track — "5%" and "100%" are centered
  in the same box, and "100%" fits inside it without overflowing the
  viewport edge. The track itself stays `--rp-height` wide and centered.
  (Dec 6 the container was 3px wide with a translateX hack, which clipped
  "100%"; the Dec 6 fix made it fit-content, which fixed the clipping but
  let the bar shift sideways as digits were added, Dec 7.)
- Implementation is `position: fixed` in the real plugin (absolute in the mockup only, so it stays inside the demo card). No JS scroll-following code is needed. Fixed elements stay with the viewport by definition, so the bar "comes down with you" for free.
- Cost: about 20-30 lines of CSS plus two settings. No new dependencies, no tracking. Performance budget unchanged.
- Mobile note: right/left edge vertical bars can overlap narrow content, so on screens under 640px default to the bottom-right pill, or hide the vertical bar and show the pill. Document this in README.
- Display mode (added Dec 5): new setting `displayMode` with three options: `bar` (bar only), `bar+percent` (default, bar plus percentage text), `percent` (percentage text only, no bar). Applies to both full and floating styles. For a vertical floating bar, percent text sits below the bar. For a pill, percent text sits inside the pill next to the mini bar, or alone when mode is `percent`. For a full-width bar, percent text sits at the end of the bar when mode is `bar+percent` or `percent`. Percent text is visual only; the aria value still carries the number for screen readers.
- Accessibility unchanged: same `role="progressbar"`, same aria label and valuetext. Pill percent text is visual only, aria still carries the value.
- E2E suite (Dec 15): Playwright matrix in `e2e/` — all 24 style/position/display-mode combinations plus targeted cases, in Chromium, Firefox, and WebKit (Edge is Blink, covered by Chromium). It found two bugs on its first run, both fixed Dec 15: full-bottom percent-only text was pushed below the viewport by a specificity clash (`.rp--pct-only.rp--full .rp-pct { top: 8px }` outranked the bottom anchoring), and right-anchored pills widened as the percent gained digits, sliding the track ~14px — pill percent text is now a fixed 3em box, same reasoning as the vertical bar's 32px container. Run with `npm run test:e2e`; screenshot contact sheet via `npm run test:e2e:sheet` (zoomed crops around the bar, embedded as data URIs so the sheet is one self-contained file).
- Full-width fill anchor (Dec 15): the full-width fill used `transform: scaleX()` with `transform-origin: inline-start`, which is not a valid transform-origin value — the declaration was dropped, the origin defaulted to center, and the fill grew from the middle of the screen instead of the edge. The fill-ratio assertion measured width only, so the suite passed; the contact sheet crops exposed it. Fill is now width % like the pill mini bar, and the matrix asserts the fill's start edge aligns with the track's start edge at 50%.
- Color validation (Dec 15, code review): `normalizeColor` used to pass through anything that was not bare hex, and the value is interpolated into the component's style attribute — a crafted color with semicolons could add arbitrary declarations to the root element (full-page overlay, external image request; confirmed in a browser). Reachable by anyone with `plugins:manage` or via the component's color prop. `normalizeColor` now allowlists plain color forms only: hex with or without `#` (3/4/6/8 digits), CSS named colors plus `currentColor`/`transparent`, `rgb()`/`rgba()`/`hsl()`/`hsla()` over a restricted character set, and `var(--name)` with no fallback, capped at 64 characters. Anything else falls back to the theme accent. Both the admin setting and the prop route through `normalizeColor`, so one fix covers both.
- Astro minimum (Dec 15, code review): settings reach the inline script via `<script define:vars={{ cfg }}>` (the only settings-to-script path; the color is not in `cfg`), relying on Astro's escaping, which had a known flaw before Astro 6.1.6. EmDash allows Astro 6.0+, so `peerDependencies` now declares `"astro": ">=6.1.6"` alongside the EmDash range. dmacias.org is on Astro 7.3.2, unaffected.
- Resize across 640px (Dec 15, code review): crossing the narrow breakpoint (phone/tablet rotation, window resize) swaps the vertical bar for the narrow pill and the fill's growth axis with it. `update()` returned early when the percentage was unchanged and never cleared the old inline width/height, so at 50% the fill dropped to zero until the next scroll, and even then a stale inline dimension halved the fill thickness (2px instead of 4px on the pill, 2px instead of 3px on the vertical bar). `applyNarrow()` now detects the mode change, clears both inline dimensions, and forces a full update; `update()` also clears the inactive axis on every write. E2E tests resize across the breakpoint in both directions at 50% for right- and left-edge styles, asserting fill ratio, thickness, and percent text with no scrolling after the resize. The narrow pill also gained the missing `flex-direction: row`, so the percentage sits beside the bar like the corner pills instead of stacking under it.
- Version constant drift (Dec 15, code review): `PLUGIN_VERSION` in `src/constants.ts` was never bumped and still reported 0.1.0 in the 0.1.1 and 0.1.2 releases, so that is the version EmDash saw; the unit tests hardcoded 0.1.0 and passed anyway. The constant is now bumped with each release and a unit test compares it against `package.json`, so drift fails the suite.
