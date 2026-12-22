export const PLATFORM_URL = 'https://app.nextsphere.it/register';

/**
 * Restituisce l'URL della piattaforma con parametri UTM leggibili per distinguere
 * quale pulsante del sito è stato cliccato. Eventuali UTM della campagna di arrivo
 * vengono comunque applicati da installPlatformAttribution().
 */
export function platformUrlWithCta(ctaContent: string): string {
  const url = new URL(PLATFORM_URL);
  url.searchParams.set('utm_source', 'nextsphere_site');
  url.searchParams.set('utm_medium', 'cta');
  url.searchParams.set('utm_content', ctaContent);
  return url.toString();
}