import { useEffect, useState } from 'react';
import type { Language } from '../i18n/translations';
import './hero-chat-phone.css';

interface HeroChatPhoneProps {
  lang: Language;
}

const CHAT_COPY: Record<
  Language,
  {
    regionLabel: string;
    guestTranslation: string;
    replyTranslation: string;
    footnote: string;
    typingLabel: string;
    headerSubtitle: string;
  }
> = {
  it: {
    regionLabel: 'Esempio di conversazione con un ospite',
    guestTranslation: 'Dove posso parcheggiare?',
    replyTranslation: 'Proprio davanti alla casa, gratis.',
    footnote: 'Esempio illustrativo: le traduzioni sono aggiunte per te',
    typingLabel: 'NextSphere sta scrivendo',
    headerSubtitle: 'Concierge AI · 24/7',
  },
  en: {
    regionLabel: 'Example conversation with a guest',
    guestTranslation: 'Where can I park?',
    replyTranslation: 'Right in front of the house, free of charge.',
    footnote: 'Illustrative example: translations are added for you',
    typingLabel: 'NextSphere is typing',
    headerSubtitle: 'AI Concierge · 24/7',
  },
};

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function HeroChatPhone({ lang }: HeroChatPhoneProps) {
  // Phases: 0 = empty, 1 = guest message, 2 = typing dots, 3 = full chat (final, static)
  const [phase, setPhase] = useState<0 | 1 | 2 | 3>(() => (prefersReducedMotion() ? 3 : 0));
  const copy = CHAT_COPY[lang];

  useEffect(() => {
    if (prefersReducedMotion()) {
      setPhase(3);
      return;
    }

    const t1 = window.setTimeout(() => setPhase(1), 450);
    const t2 = window.setTimeout(() => setPhase(2), 1400);
    const t3 = window.setTimeout(() => setPhase(3), 2550);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, []);

  return (
    <div
      className="ns-hero-phone-wrap"
      data-testid="hero-chat-phone"
      aria-label={copy.regionLabel}
      role="region"
    >
      <div className="ns-hero-phone-frame">
        <div className="ns-hero-phone-screen">
          {/* Status bar */}
          <div className="flex items-center justify-between px-5 pt-2.5 pb-1.5 text-[11px] font-semibold tracking-tight text-white/85">
            <span>23:47</span>
            <span
              aria-hidden="true"
              className="h-3.5 w-16 rounded-full bg-black/75 border border-white/10"
            />
            <div aria-hidden="true" className="flex items-center gap-1.5">
              <span className="inline-flex items-end gap-[2px]">
                <span className="h-1.5 w-[2px] rounded-full bg-white/70" />
                <span className="h-2 w-[2px] rounded-full bg-white/80" />
                <span className="h-2.5 w-[2px] rounded-full bg-white/90" />
              </span>
              <span className="h-2.5 w-4 rounded-[3px] border border-white/70 p-[1px] inline-flex items-center">
                <span className="h-full w-3 rounded-[1px] bg-[#deb67d]" />
              </span>
            </div>
          </div>

          {/* Chat header */}
          <div className="flex items-center justify-between border-b border-white/10 bg-[#201a15]/90 px-4 py-2.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#deb67d]/20 border border-[#deb67d]/45 text-[11px] font-bold text-[#f0d3a6]">
                NS
              </span>
              <div className="text-left leading-tight">
                <p className="text-[12px] font-semibold text-white">NextSphere</p>
                <p className="text-[10px] text-white/60">{copy.headerSubtitle}</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#deb67d]/12 px-2 py-0.5 text-[10px] font-medium text-[#e7c38e]">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#deb67d]" />
              DE
            </span>
          </div>

          {/* Chat body with fixed min-height to prevent layout shift */}
          <div className="flex min-h-[212px] flex-col gap-3 px-3.5 py-4 text-left">
            <div className="text-center">
              <span className="inline-block rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[10px] font-medium text-white/60">
                23:47
              </span>
            </div>

            {phase >= 1 && (
              <div className="flex justify-end">
                <div
                  data-testid="hero-chat-guest"
                  className="ns-hero-chat-bubble max-w-[85%] rounded-2xl rounded-br-sm bg-[#f4ede2] px-3.5 py-2.5 shadow-sm"
                >
                  <p className="text-[13px] font-medium leading-snug text-[#1c1814]">
                    Wo kann ich parken?
                  </p>
                  <p className="mt-1 text-[11px] leading-snug text-[#6b645c]">
                    {copy.guestTranslation}
                  </p>
                </div>
              </div>
            )}

            {phase === 2 && (
              <div className="flex justify-start">
                <div
                  data-testid="hero-chat-typing"
                  aria-label={copy.typingLabel}
                  className="ns-hero-chat-bubble inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-[#deb67d]/25 bg-[#26201a] px-3.5 py-3"
                >
                  <span className="ns-hero-typing-dot" />
                  <span className="ns-hero-typing-dot" />
                  <span className="ns-hero-typing-dot" />
                </div>
              </div>
            )}

            {phase >= 3 && (
              <div className="flex justify-start">
                <div
                  data-testid="hero-chat-reply"
                  className="ns-hero-chat-bubble max-w-[88%] rounded-2xl rounded-bl-sm border border-[#deb67d]/30 bg-[#26201a] px-3.5 py-2.5 shadow-sm"
                >
                  <p className="text-[13px] font-medium leading-snug text-white">
                    Direkt vor dem Haus, kostenlos.
                  </p>
                  <p className="mt-1 text-[11px] leading-snug text-[#a9a097]">
                    {copy.replyTranslation}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <p
        data-testid="hero-chat-footnote"
        className="mt-3 text-center text-[11px] leading-snug text-white/70 [text-shadow:0_1px_10px_rgba(25,18,13,0.85)]"
      >
        {copy.footnote}
      </p>
    </div>
  );
}
