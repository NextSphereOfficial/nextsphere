import { useEffect } from 'react';
import { installPlatformAttribution } from '../lib/platformAttribution';
import { trackConversionEvent } from '../lib/conversionEvents';

let halfPageSent = false;

/** Invisible, lightweight journey plumbing, separate from consent ownership. */
export function ConversionSignals() {
  useEffect(() => {
    const cleanup = installPlatformAttribution();
    const onScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (!halfPageSent && maxScroll > 0 && window.scrollY / maxScroll >= 0.5) {
        halfPageSent = trackConversionEvent('scroll_50');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cleanup();
    };
  }, []);
  return null;
}
