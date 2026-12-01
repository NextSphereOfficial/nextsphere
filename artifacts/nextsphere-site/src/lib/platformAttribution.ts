const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id'] as const;

/** Carry only explicitly approved URL campaign parameters, without storage. */
export function platformUrlWithUtms(href: string, landingSearch: string): string {
  const destination = new URL(href);
  if (destination.origin !== 'https://app.nextsphere.it') return href;
  const query = new URLSearchParams(landingSearch);
  for (const key of UTM_KEYS) {
    const value = query.get(key);
    if (value) destination.searchParams.set(key, value);
  }
  return destination.href;
}

/**
 * Handles every existing and lazily mounted platform anchor, including keyboard
 * navigation and opening links in a new tab. No cookies or visitor identifiers.
 */
export function installPlatformAttribution(): () => void {
  const landingSearch = window.location.search;
  const decorate = (root: ParentNode) => {
    for (const anchor of root.querySelectorAll<HTMLAnchorElement>('a[href]')) {
      try {
        if (new URL(anchor.href).origin !== 'https://app.nextsphere.it') continue;
        const next = platformUrlWithUtms(anchor.href, landingSearch);
        if (anchor.href !== next) anchor.href = next;
      } catch { /* An unrelated malformed link must not interrupt navigation. */ }
    }
  };
  decorate(document);
  const observer = new MutationObserver(() => decorate(document));
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
  return () => observer.disconnect();
}
