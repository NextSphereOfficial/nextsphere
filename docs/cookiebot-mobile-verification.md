# Cookiebot mobile verification

## Status — 2026-12-01

**Provisional runtime checks passed; final public-release check pending.**

The canonical site is https://www.nextsphere.it. When inspected, it served
`/assets/index-iNlN0zdQ.css`, with no Cookiebot mobile selectors, and
`/assets/index-BmDsetue.js`. The new presentation rules were therefore not
published. Replit's public deployment and the canonical Vercel site are separate.

Tests below used the **real Cookiebot runtime on the authorized public domain**,
with the current stylesheet temporarily injected into the testing browser.
Nothing was published or changed in the Cookiebot account. This is not a
verification of the final deployed build or of an isolated HTML template.

## Fixes

- Remove native centering transforms in every mobile panel, not just the intro.
- Reserve a real 42px button row and 58px footer; do not let native percentage
  heights and flex wrappers collapse it.
- Compact only the introductory tab. Expanded preferences retain native layout.
- Expose Cookiebot's existing Personalizza / Customize button, whose native
  click handler opens Details. Hide introductory Allow selection, not controls
  inside the actual preferences panel.
- Keep the complete notice readable through scrolling, without line clamps.
- Do not override root display or visibility; Cookiebot owns banner dismissal.
- `index.html`, consent decisions, tracking gates and provider configuration
  were not modified.

## Observations at 375 × 812

The browser's layout width was 360px because its vertical scrollbar occupied
15px. Document scrollWidth and clientWidth were equal: no horizontal overflow.

| Check | Result with browser-only CSS injection |
| --- | --- |
| Intro, Italian and English | 243.6px high, bottom exactly 812px (30% of viewport) |
| Three initial choices | All visible and hit-testable, y759–801; 42px high |
| Native Customize / Personalizza | Opened the full preferences on screen |
| Preferences | y16–812; footer y592–812, all controls visible |
| Category scrolling | Marketing and Unclassified reachable |
| Complete notice | Readable by scrolling; Show details reachable |
| Reject | Banner and overlay disappeared; page scrolled normally |
| Reopen via real footer control | Opened saved preferences |
| Accept all | Banner and overlay disappeared |
| Reload | Consent persisted; no blocking overlay |
| Console | No application exceptions reported |

Italian was verified using a fresh browser context with navigator language and
Accept-Language set to Italian before navigation. Cookiebot supplied its real
Italian copy; no text or HTML translations were fabricated. The site's IT/EN
toggle does not control Cookiebot's language, which follows the browser locale.

## Local checks

```sh
node --test artifacts/nextsphere-site/src/cookieMobile.test.mjs \
  artifacts/nextsphere-site/src/tagManager.test.mjs
pnpm --filter @workspace/nextsphere-site run build
```

Ten assertions passed and the production build passed.

## To finish after publishing through GitHub → Vercel

1. Confirm the canonical site's newly served CSS contains the mobile rules.
2. Remove all browser-injected test styles and use fresh consent contexts.
3. Repeat the real public intro, Customize, reject, reopen and accept checks at
   375 × 812, in native Italian and English.
4. Confirm buttons are not clipped, the full notice/preferences remain readable,
   and no banner or overlay intercepts the page after consent.

Do not mark the public-release verification complete based solely on the
provisional measurements above.
