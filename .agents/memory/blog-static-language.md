---
name: Blog static language
description: Why the no-JavaScript blog snapshot is Italian while the interactive site remains bilingual.
---

Keep the initial blog HTML in Italian; retain English as an interactive language
selection on the same URLs. Do not add English routes or hreflang as an incidental
prerendering change.

**Why:** The blog's existing language model has one canonical URL per article,
not separately addressable translations. Prerendering was intentionally limited
to making that default document readable without changing the URL strategy.

**How to apply:** Any future request for English reading without JavaScript
needs an explicit language-addressing decision, with canonical URLs, links and
metadata updated together rather than relying on a browser's saved preference.
