# e2e browser tests

Automated replacement for clicking through every setting combination by
hand in Chrome, Firefox, and Edge.

## Run it

```sh
npm run test:e2e          # build + serve harness, run all browsers
npm run test:e2e:sheet    # Chromium screenshots of all 24 combos + contact sheet
```

First time only, install the browsers Playwright drives:

```sh
npx playwright install chromium firefox webkit
```

`npm run test:e2e` rebuilds `dist/` and the harness site itself (via
Playwright's `webServer`), so there is nothing to start by hand.

## What it covers

The harness is a minimal Astro site (`src/pages/c/[id].astro`) that
renders the **real** component from `../../astro/ReadingProgress.astro`,
one generated page per combination, each with a 3000px article. The
`emdash` imports are stubbed (`stubs/`) so there is no EmDash handler
and props alone drive the component — its documented fallback path
(props > stored admin settings > defaults). That means these tests
verify rendering and behavior for every setting value, but not the
admin-settings round trip itself (covered by the vitest unit tests for
`readSettings`/config, and by manual preview checks).

Matrix (`tests/matrix.spec.ts`) — all 24 combinations:
full × {top, bottom} × {bar, bar+percent, percent} and
floating × {right, left, top-right, top-left, bottom-right,
bottom-left} × {bar, bar+percent, percent}. Per combination, per
browser: bar visible; 0% / 50% / 100% at top / middle / article end;
fill proportion tracks scroll; placement bounding box (full edge,
vertical edge centered, pill in its named corner); displayMode
renders track and/or percent as expected; track x identical at 5% and
100% (digit-shift regression); percent fully inside the viewport at
100% (clipping regression).

Targeted (`tests/targeted.spec.ts`): height 2 vs 4; color `#6d28d9`
and bare `6d28d9` both render `rgb(109, 40, 217)`; showOnPaths match
shows / non-match hides; short article stays hidden; customLabel sets
the aria label; 390px viewport turns a vertical edge bar into the
bottom-right pill; custom articleSelector.

## Browsers, and the Edge note

Projects are Chromium, Firefox (Gecko), and WebKit (Safari's engine).
**Edge is not installed**: Edge is Chromium/Blink, the same engine as
the Chromium project, so for this CSS/JS the Chromium run covers Edge.
Real Edge cannot be installed on this Linux VM. If a future bug is
suspected to be Edge-specific (browser chrome, not engine), it still
needs a manual check in Edge on Windows/macOS.

## Contact sheet

`npm run test:e2e:sheet` screenshots each of the 24 combinations at
50% scroll in Chromium into `screenshots/` and writes
`contact-sheet.html` (labeled grid). Open that file in any browser to
eyeball every combination at once. Screenshots, the sheet, the built
harness (`dist/`), and test results are gitignored — local only.

## Package safety

`e2e/` is not in `package.json`'s `files` list, and `astro` /
`@playwright/test` are devDependencies, so nothing here ships in the
published package.
