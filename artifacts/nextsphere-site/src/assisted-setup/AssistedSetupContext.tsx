import { createContext, lazy, Suspense, useCallback, useContext, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { CtaPosition } from '../lib/conversionEvents';
import { trackConversionEvent } from '../lib/conversionEvents';

const AssistedSetupDialog = lazy(() => import('./AssistedSetupDialog'));

interface AssistedSetupContextValue {
  openSetup: (position: CtaPosition, opener?: HTMLElement) => void;
}

const AssistedSetupContext = createContext<AssistedSetupContextValue | null>(null);

export function AssistedSetupProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const trigger = useRef<HTMLElement | null>(null);

  const openSetup = useCallback((position: CtaPosition, opener?: HTMLElement) => {
    trigger.current = opener ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    trackConversionEvent('cta_click', { cta_id: 'assisted_setup', cta_position: position });
    trackConversionEvent('contact_modal_open', { cta_position: position });
    setHasOpened(true);
    setOpen(true);
  }, []);

  return (
    <AssistedSetupContext.Provider value={{ openSetup }}>
      {children}
      {hasOpened && (
        <Suspense fallback={null}>
          <AssistedSetupDialog open={open} onOpenChange={setOpen} returnFocus={() => {
            if (trigger.current?.isConnected && trigger.current !== document.body) {
              trigger.current.focus({ preventScroll: true });
            } else {
              Array.from(document.querySelectorAll<HTMLElement>(
                '[data-testid="btn-nav-assisted-mobile"],[data-testid="hero-cta-assisted-setup"],[data-testid="btn-nav-assisted-desktop"]',
              )).find((element) => element.getClientRects().length > 0)?.focus({ preventScroll: true });
            }
          }} />
        </Suspense>
      )}
    </AssistedSetupContext.Provider>
  );
}

export function useAssistedSetup() {
  const context = useContext(AssistedSetupContext);
  if (!context) throw new Error('useAssistedSetup must be used inside AssistedSetupProvider');
  return context;
}
