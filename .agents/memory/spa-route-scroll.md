---
name: SPA route scroll
description: How page-to-page navigation should reset the viewport in the NextSphere single-page app.
---

Page links in the footer must reset the window scroll immediately on click and again after the SPA route change; browser history scroll restoration should remain manual.

**Why:** A route-change effect alone briefly reset the viewport, but the browser later restored the previous footer-level position. This made newly opened pages appear unchanged, especially on mobile.

**How to apply:** Preserve anchor links that intentionally target homepage sections. For ordinary page links, use the shared page-top reset and keep the route-level post-navigation reset active.

## Links that must open a new tab

Use a native anchor (including the artifact base prefix) for a new-tab privacy
link inside a form, rather than relying on a router Link with `target="_blank"`.

**Why:** This workspace's Wouter Link intercepted an ordinary click despite its
target attribute, replacing the form's current page. A browser test confirmed
that a native anchor opened a separate tab and preserved the draft.

**How to apply:** Keep ordinary internal navigation on the router, but use
`<a target="_blank" rel="noopener noreferrer">` where retaining the current page
is a functional requirement. Re-check router behavior before changing this.