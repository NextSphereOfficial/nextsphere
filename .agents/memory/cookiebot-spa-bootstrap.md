---
name: Cookiebot SPA bootstrap
description: Prevent Cookiebot automatic blocking from stopping the essential frontend application script.
---

When Cookiebot automatic blocking is enabled, explicitly exempt the essential SPA bootstrap script from consent blocking; do not exempt analytics or other optional tracking scripts.

**Why:** Cookiebot can neutralize an unclassified Vite entry script during development, leaving the app shell blank before React mounts.

**How to apply:** Keep the startup script marked as consent-ignored whenever Cookiebot's automatic blocking mode is active, while allowing Cookiebot to manage GA4 and all other non-essential scripts normally.

Verify the exemption in compiled HTML, not only in the source template.

**Why:** Vite reconstructs the production entry tag and can discard its custom
consent attribute, despite the development page working correctly.

**How to apply:** Preserve the exemption only for the actual compiled app entry
and include the built HTML in verification whenever changing tracking or builds.

The GTM loader is a separate, deliberate exception: follow Cookiebot's documented
order of denied Consent Mode defaults, exempted GTM loader, then Cookiebot outside
the container. This does not exempt actual GA4 scripts or arbitrary container tags.

**Why:** Automatic blocking can prevent the manager from loading, while Google
consent state and tag-level consent requirements govern the tags it manages.

**How to apply:** Keep existing standalone GA4 statistics-gated until an intentional
migration. Avoid adding the same GA4 property through both paths. Require consent
checks for non-Google tags in GTM; Consent Mode alone is not their consent gate.

Treat container diagnostics, browser transport, and GA4 ingestion as separate
checks when analytics configuration is split between the page and GTM.

**Why:** A paused in-container Google tag can produce a missing-tag diagnostic
despite a working standalone configuration. Tag Assistant's sent-hit label and a
collection endpoint HTTP 204 do not establish visibility in GA4 reports.

**How to apply:** Check a normal non-preview visit with Statistics consent, then
verify received events in the correct GA4 property. Do not reactivate a duplicate
base tag solely to clear a diagnostic warning.

## Meta Pixel consent ownership

Keep the Meta Pixel integration in GTM rather than duplicating it in the site's
HTML. Its consent controller must check Cookiebot marketing approval before any
Meta script is loaded or any event is sent, handle both saved and newly granted
consent, and communicate later withdrawal. Initialize and send the initial
PageView only once per document, including after repeated consent toggles.

**Why:** The user confirmed the direct Cookiebot controller worked in preview:
the Pixel was absent after a fresh load without marketing approval and became
available after approval. External GTM configuration is not discoverable from
the site's source alone. The earlier failure's exact cause was not established.

**How to apply:** A controller may run on All Pages without an additional Google
consent gate only while its own prior-marketing-consent check remains intact.
This is not permission to exempt an unconditional Meta loader from consent.
Do not interpret automatically detected Cookiebot button clicks as subscriptions.

## Banner presentation checks

Verify banner presentation on an authorized origin with Cookiebot's runtime
active. An isolated copy of the provider's template is not sufficient evidence
that consent controls fit or that expanded preferences behave correctly.

**Why:** Cookiebot rejects unauthorized preview origins, and its raw templates
depend on runtime visibility, measurements and classes. A static template can
render controls that the real service would hide or lay out differently.

**How to apply:** Keep presentation changes separate from consent ownership and
report the authorized-domain verification gap explicitly. Do not bypass the
domain restriction or disable tracking protection to make the preview pass.

For pre-release layout checks, temporarily injecting the proposed stylesheet
into a testing browser on the authorized public site is useful. Label these
results provisional and still verify the actual release without injection.

**Why:** This exercises the provider's real runtime measurements and native
controls without requiring unauthorized preview access or changing public
Cookiebot settings. It exposed layout failures that a template-only fixture
could not reliably diagnose.