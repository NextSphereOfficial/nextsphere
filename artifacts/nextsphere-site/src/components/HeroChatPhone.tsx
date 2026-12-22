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
    guest1Translation: string;
    reply1Translation: string;
    guest2Translation: string;
    reply2Translation: string;
    footnote: string;
    typingLabel: string;
    headerSubtitle: string;
    inputPlaceholder: string;
  }
> = {
  it: {
    regionLabel: 'Esempio di conversazione con un ospite',
    guest1Translation: 'Dove posso parcheggiare?',
    reply1Translation: 'Proprio davanti alla casa, gratis.',
    guest2Translation: 'Fino a che ora è il check-out?',
    reply2Translation: 'Fino alle 10. Buona notte!',
    footnote: 'Esempio illustrativo',
    typingLabel: 'NextSphere sta scrivendo',
    headerSubtitle: 'Concierge AI · 24/7',
    inputPlaceholder: 'Scrivi un messaggio…',
  },
  en: {
    regionLabel: 'Example conversation with a guest',
    guest1Translation: 'Where can I park?',
    reply1Translation: 'Right in front of the house, free of charge.',
    guest2Translation: 'What time is check-out?',
    reply2Translation: 'Until 10 AM. Good night!',
    footnote: 'Illustrative example',
    typingLabel: 'NextSphere is typing',
    headerSubtitle: 'AI Concierge · 24/7',
    inputPlaceholder: 'Write a message…',
  },
};

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function TypingBubble({ label }: { label: string }) {
  return (
    <div className="flex justify-start">
      <div
        data-testid="hero-chat-typing"
        aria-label={label}
        className="ns-hero-chat-bubble inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-[#e6dfd3] bg-white px-3.5 py-2.5 shadow-[0_1px_2px_rgba(24,20,16,0.05)]"
      >
        <span className="ns-hero-typing-dot" />
        <span className="ns-hero-typing-dot" />
        <span className="ns-hero-typing-dot" />
      </div>
    </div>
  );
}

export default function HeroChatPhone({ lang }: HeroChatPhoneProps) {
  // Phases (complete in 5.2s, <= 6s max, then static):
  // 0 = empty, 1 = guest 1, 2 = typing 1, 3 = reply 1,
  // 4 = guest 2, 5 = typing 2, 6 = reply 2 (final)
  const [phase, setPhase] = useState<0 | 1 | 2 | 3 | 4 | 5 | 6>(() =>
    prefersReducedMotion() ? 6 : 0,
  );
  const copy = CHAT_COPY[lang];

  useEffect(() => {
    if (prefersReducedMotion()) {
      setPhase(6);
      return;
    }

    const timers = [
      window.setTimeout(() => setPhase(1), 450),
      window.setTimeout(() => setPhase(2), 1350),
      window.setTimeout(() => setPhase(3), 2250),
      window.setTimeout(() => setPhase(4), 3350),
      window.setTimeout(() => setPhase(5), 4250),
      window.setTimeout(() => setPhase(6), 5200),
    ];

    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, []);

  return (
    <div
      className="w-full"
      aria-label={copy.regionLabel}
      role="region"
    >
      {/* ── DESKTOP (1024px+): realistic smartphone frame (~280x570) with 2 exchanges ── */}
      <div className="hidden lg:block ns-hero-phone-wrap" data-testid="hero-chat-phone">
        <div className="ns-hero-phone-frame">
          <div className="ns-hero-phone-screen">
            {/* Status bar — only timestamp in the phone */}
            <div className="flex items-center justify-between px-5 pt-2.5 pb-1.5 text-[11px] font-semibold tracking-tight text-[#1c1814]">
              <span>23:47</span>
              <span
                aria-hidden="true"
                className="h-3.5 w-14 rounded-full bg-[#181410]"
              />
              <div aria-hidden="true" className="flex items-center gap-1.5">
                <span className="inline-flex items-end gap-[2px]">
                  <span className="h-1.5 w-[2px] rounded-full bg-[#1c1814]/55" />
                  <span className="h-2 w-[2px] rounded-full bg-[#1c1814]/75" />
                  <span className="h-2.5 w-[2px] rounded-full bg-[#1c1814]" />
                </span>
                <span className="h-2.5 w-4 rounded-[3px] border border-[#1c1814]/75 p-[1px] inline-flex items-center">
                  <span className="h-full w-3 rounded-[1px] bg-[#1c1814]" />
                </span>
              </div>
            </div>

            {/* Light chat header */}
            <div className="flex items-center justify-between border-b border-[#ebe4d8] bg-[#f7f3ec] px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#deb67d]/30 border border-[#c89d5d]/45 text-[11px] font-bold text-[#6e4f24]">
                  NS
                </span>
                <div className="text-left leading-tight">
                  <p className="text-[12px] font-semibold text-[#1c1814]">NextSphere</p>
                  <p className="text-[10px] text-[#6d655c]">{copy.headerSubtitle}</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#f0e2c8] px-2 py-0.5 text-[10px] font-semibold text-[#6f4f22]">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#b78a47]" />
                DE
              </span>
            </div>

            {/* Chat conversation — 2 exchanges, one message at a time */}
            <div className="flex flex-1 flex-col justify-start gap-5 px-3.5 py-5 text-left">
              {phase >= 1 && (
                <div className="flex justify-end">
                  <div
                    data-testid="hero-chat-guest-1"
                    className="ns-hero-chat-bubble max-w-[88%] rounded-2xl rounded-br-sm border border-[#e5cda4] bg-[#f4e5ca] px-3.5 py-2.5 shadow-[0_1px_2px_rgba(24,20,16,0.04)]"
                  >
                    <p className="text-[12.5px] font-semibold leading-snug text-[#1c1814]">
                      Wo kann ich parken?
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#5e554a]">
                      {copy.guest1Translation}
                    </p>
                  </div>
                </div>
              )}

              {phase === 2 && <TypingBubble label={copy.typingLabel} />}

              {phase >= 3 && (
                <div className="flex justify-start">
                  <div
                    data-testid="hero-chat-reply-1"
                    className="ns-hero-chat-bubble max-w-[88%] rounded-2xl rounded-bl-sm border border-[#e5ded2] bg-white px-3.5 py-2.5 shadow-[0_1px_2px_rgba(24,20,16,0.05)]"
                  >
                    <p className="text-[12.5px] font-medium leading-snug text-[#1c1814]">
                      Direkt vor dem Haus, kostenlos.
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#665e54]">
                      {copy.reply1Translation}
                    </p>
                  </div>
                </div>
              )}

              {phase >= 4 && (
                <div className="flex justify-end">
                  <div
                    data-testid="hero-chat-guest-2"
                    className="ns-hero-chat-bubble max-w-[88%] rounded-2xl rounded-br-sm border border-[#e5cda4] bg-[#f4e5ca] px-3.5 py-2.5 shadow-[0_1px_2px_rgba(24,20,16,0.04)]"
                  >
                    <p className="text-[12.5px] font-semibold leading-snug text-[#1c1814]">
                      Bis wann ist der Check-out?
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#5e554a]">
                      {copy.guest2Translation}
                    </p>
                  </div>
                </div>
              )}

              {phase === 5 && <TypingBubble label={copy.typingLabel} />}

              {phase >= 6 && (
                <div className="flex justify-start">
                  <div
                    data-testid="hero-chat-reply-2"
                    className="ns-hero-chat-bubble max-w-[88%] rounded-2xl rounded-bl-sm border border-[#e5ded2] bg-white px-3.5 py-2.5 shadow-[0_1px_2px_rgba(24,20,16,0.05)]"
                  >
                    <p className="text-[12.5px] font-medium leading-snug text-[#1c1814]">
                      Bis 10 Uhr. Gute Nacht!
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#665e54]">
                      {copy.reply2Translation}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Decorative fake composer bar */}
            <div
              aria-hidden="true"
              className="border-t border-[#ebe4d8] bg-[#f7f3ec] px-3 pt-2.5 pb-2"
            >
              <div className="flex items-center justify-between gap-2 rounded-full border border-[#e3dacb] bg-white px-3 py-1.5">
                <span className="text-[11.5px] text-[#8d8479] select-none">
                  {copy.inputPlaceholder}
                </span>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#deb67d] text-[#1c1814]">
                  <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M3 8h10M9 4l4 4-4 4"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </div>
              <div className="mt-2.5 flex justify-center">
                <span className="h-1 w-24 rounded-full bg-[#1c1814]/20" />
              </div>
            </div>
          </div>
        </div>

        <p
          data-testid="hero-chat-footnote"
          className="mt-3.5 text-center"
        >
          <span className="inline-block rounded-full bg-[#17120e]/70 px-3 py-1 text-[11px] font-medium text-white/90 backdrop-blur-[2px]">
            {copy.footnote}
          </span>
        </p>
      </div>

      {/* ── MOBILE (< 1024px): no phone frame, first exchange only as two bubbles ── */}
      <div
        className="lg:hidden mx-auto max-w-[332px] space-y-2.5 text-left"
        data-testid="hero-chat-mobile"
      >
        <div className="min-h-[126px] flex flex-col gap-2.5">
          {phase >= 1 && (
            <div className="flex justify-end">
              <div
                data-testid="hero-chat-mobile-guest"
                className="ns-hero-chat-bubble max-w-[86%] rounded-2xl rounded-br-sm border border-[#e5cda4] bg-[#f4e5ca] px-3.5 py-2.5 shadow-md"
              >
                <p className="text-[13px] font-semibold leading-snug text-[#1c1814]">
                  Wo kann ich parken?
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-[#5e554a]">
                  {copy.guest1Translation}
                </p>
              </div>
            </div>
          )}

          {phase === 2 && <TypingBubble label={copy.typingLabel} />}

          {phase >= 3 && (
            <div className="flex justify-start">
              <div
                data-testid="hero-chat-mobile-reply"
                className="ns-hero-chat-bubble max-w-[88%] rounded-2xl rounded-bl-sm border border-[#e5ded2] bg-white px-3.5 py-2.5 shadow-md"
              >
                <p className="text-[13px] font-medium leading-snug text-[#1c1814]">
                  Direkt vor dem Haus, kostenlos.
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-[#665e54]">
                  {copy.reply1Translation}
                </p>
              </div>
            </div>
          )}
        </div>

        <p
          data-testid="hero-chat-mobile-footnote"
          className="text-center"
        >
          <span className="inline-block rounded-full bg-[#17120e]/70 px-3 py-1 text-[11px] font-medium text-white/90 backdrop-blur-[2px]">
            {copy.footnote}
          </span>
        </p>
      </div>
    </div>
  );
}
