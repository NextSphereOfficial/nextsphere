import { track } from '@vercel/analytics';
import { hasAnalyticsConsent } from './analyticsConsent';
import { ctaPosition, trackConversionEvent } from './conversionEvents';

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/**
 * Conversion intent is emitted to GTM only; actual registration is owned by
 * the separate app, never inferred from a marketing-site click.
 */
export function trackCta(location: string) {
  const cta_position = ctaPosition(location);
  trackConversionEvent('cta_click', { cta_id: 'free_trial', cta_position });
  trackConversionEvent('trial_click', { cta_position });
}

/** A demo overlay opening is intent, separate from platform CTAs and playback. */
export function trackDemoOpen(source: 'hero' | 'teaser'): boolean {
  return trackConversionEvent('demo_open', { source });
}

/** Consent is checked for every event, including after mid-playback revocation. */
export function trackAnalyticsEvent(
  name: string,
  properties: Record<string, string | number | boolean>,
  aggregateLocation: string,
): boolean {
  if (!hasAnalyticsConsent()) return false;
  try { track(name, properties); } catch { /* the API can still record the event */ }
  aggregate(aggregateLocation);
  return true;
}

function aggregate(location: string) {
  // Reuse the existing location-based API, without identifiers or user content.
  try {
    void fetch(`${BASE}/api/analytics/cta`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      keepalive: true,
      body: JSON.stringify({ location }),
    }).catch(() => { /* analytics must never break the UX */ });
  } catch { /* fetch may also fail synchronously */ }
}
