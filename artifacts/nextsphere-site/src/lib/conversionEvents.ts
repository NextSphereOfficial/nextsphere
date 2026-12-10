import { hasAnalyticsConsent } from './analyticsConsent';

export type CtaPosition =
  | 'hero'
  | 'pricing'
  | 'nav'
  | 'demo_end'
  | 'assisted_setup_section'
  | 'property_manager'
  | 'final_banner';
type ConversionEvent = 'cta_click' | 'demo_open' | 'demo_chat_question' |
  'contact_modal_open' | 'generate_lead' | 'booking_click' | 'trial_click' | 'scroll_50';

// An allow-list makes it impossible for form values, UTM contents or contact
// details to accidentally enter the analytics payload.
const fields: Record<ConversionEvent, readonly string[]> = {
  cta_click: ['cta_id', 'cta_position'],
  demo_open: ['source'],
  demo_chat_question: ['question'],
  contact_modal_open: ['cta_position'],
  generate_lead: ['lead_type'],
  booking_click: ['cta_position'],
  trial_click: ['cta_position'],
  scroll_50: [],
};

/**
 * No direct gtag/fbq calls, identifiers, pre-consent queue or retroactive replay.
 * GTM remains responsible for forwarding events with its own tag consent gates.
 */
export function trackConversionEvent(
  event: ConversionEvent,
  parameters: Record<string, string | number | boolean> = {},
): boolean {
  if (!hasAnalyticsConsent()) return false;
  const allowed = fields[event];
  if (!allowed) return false;
  const payload: Record<string, string | number | boolean> = { event };
  for (const key of allowed) {
    const value = parameters[key];
    if (value !== undefined) payload[key] = value;
  }
  const target = window as Window & { dataLayer?: unknown[] };
  target.dataLayer ??= [];
  target.dataLayer.push(payload);
  return true;
}

export function ctaPosition(location: string): CtaPosition {
  if (/navbar|^nav/.test(location)) return 'nav';
  if (/pricing/.test(location)) return 'pricing';
  if (/demo/.test(location)) return 'demo_end';
  if (/property_manager/.test(location)) return 'property_manager';
  if (/assisted_setup/.test(location)) return 'assisted_setup_section';
  if (/final_banner/.test(location)) return 'final_banner';
  return 'hero';
}
