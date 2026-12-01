import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, ArrowRight, Check } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { useAssistedSetup } from '../../assisted-setup/AssistedSetupContext';
import { assistedSetupCopy } from '../../assisted-setup/copy';
import { trackConversionEvent } from '../../lib/conversionEvents';
import { DEMO_QUESTION_IDS, demoChatContent, type DemoQuestionId } from './demoChatContent';

const MAX_ANSWERS = DEMO_QUESTION_IDS.length;
const CTA_AFTER = 2;

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export default function DemoChat() {
  const { lang } = useTranslation();
  const locale: 'it' | 'en' = lang === 'en' ? 'en' : 'it';
  const copy = demoChatContent[locale];
  const { openSetup } = useAssistedSetup();

  const [answered, setAnswered] = useState<DemoQuestionId[]>([]);
  const [pending, setPending] = useState<DemoQuestionId | null>(null);
  const timer = useRef<number | null>(null);
  const pendingRef = useRef<DemoQuestionId | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  const clearTimer = useCallback(() => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  }, []);

  const reset = useCallback(() => {
    clearTimer();
    pendingRef.current = null;
    setPending(null);
    setAnswered([]);
  }, [clearTimer]);

  // Language switch: start clean so no stale-language bubbles remain.
  const prevLang = useRef(locale);
  useEffect(() => {
    if (prevLang.current !== locale) {
      prevLang.current = locale;
      reset();
    }
  }, [locale, reset]);

  useEffect(() => clearTimer, [clearTimer]);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [answered, pending]);

  const ask = (id: DemoQuestionId) => {
    if (pendingRef.current || answered.includes(id) || answered.length >= MAX_ANSWERS) return;
    pendingRef.current = id;
    setPending(id);
    trackConversionEvent('demo_chat_question', { question: copy.questions[id].question });
    timer.current = window.setTimeout(() => {
      timer.current = null;
      pendingRef.current = null;
      setPending(null);
      setAnswered((prev) => (prev.includes(id) ? prev : [...prev, id].slice(-MAX_ANSWERS)));
    }, prefersReducedMotion() ? 250 : 950);
  };

  const remaining = DEMO_QUESTION_IDS.filter((id) => !answered.includes(id) && id !== pending);
  const showCta = answered.length >= CTA_AFTER;
  const started = answered.length > 0 || pending !== null;

  return (
    <div className="demo-chat relative rounded-2xl border border-primary/25 bg-[#141210] shadow-[0_24px_60px_-30px_rgba(222,182,125,0.35)] overflow-hidden" data-testid="demo-chat">
      <style>{`
        @keyframes dc-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        @keyframes dc-dot { 0%, 80%, 100% { opacity: .3; transform: translateY(0); } 40% { opacity: 1; transform: translateY(-2px); } }
        .demo-chat .dc-in { animation: dc-in .35s cubic-bezier(.22,1,.36,1) both; }
        .demo-chat .dc-dot { animation: dc-dot 1.1s infinite ease-in-out; }
        @media (prefers-reduced-motion: reduce) {
          .demo-chat .dc-in, .demo-chat .dc-dot { animation: none; }
        }
      `}</style>

      {/* Header */}
      <div className="flex items-center gap-3 px-4 sm:px-5 py-3 border-b border-white/10 bg-white/[0.03]">
        <div aria-hidden className="w-9 h-9 rounded-full bg-primary/15 border border-primary/40 flex items-center justify-center text-primary font-heading font-bold text-sm">CR</div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white leading-tight">{copy.propertyName}</p>
          <p className="text-[11px] uppercase tracking-widest text-primary/80">{copy.propertyMeta}</p>
        </div>
        {started && (
          <button
            type="button"
            onClick={reset}
            data-testid="button-demo-chat-restart"
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg text-xs text-gray-300 hover:text-white hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <RotateCcw size={14} aria-hidden /> {copy.restart}
          </button>
        )}
      </div>

      {/* Transcript */}
      <div
        ref={scroller}
        role="log"
        aria-live="polite"
        aria-label={copy.assistantLabel}
        aria-busy={pending !== null}
        data-testid="demo-chat-log"
        className={`px-4 sm:px-5 py-4 space-y-3 overflow-y-auto overscroll-contain ${started ? 'h-[260px] sm:h-[320px]' : 'h-[100px] sm:h-[140px]'}`}
      >
        <Bubble side="bot" label={copy.assistantLabel}>{copy.welcome}</Bubble>
        {answered.map((id) => (
          <div key={id} className="space-y-3">
            <Bubble side="guest" label={copy.guestLabel}>{copy.questions[id].question}</Bubble>
            <Bubble side="bot" label={copy.assistantLabel} testId={`text-demo-answer-${id}`}>{copy.questions[id].answer}</Bubble>
          </div>
        ))}
        {pending && (
          <>
            <Bubble side="guest" label={copy.guestLabel}>{copy.questions[pending].question}</Bubble>
            <div className="dc-in flex items-center gap-2 text-xs text-gray-300" data-testid="status-demo-typing">
              <span aria-hidden className="inline-flex gap-1 rounded-full bg-white/[0.06] px-3 py-2">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="dc-dot w-1.5 h-1.5 rounded-full bg-primary" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </span>
              <span>{copy.typing}</span>
            </div>
          </>
        )}
      </div>

      {/* Choices */}
      <div className="border-t border-white/10 px-4 sm:px-5 py-4 bg-black/20">
        {remaining.length > 0 ? (
          <>
            <p id="demo-chat-choose" className="text-[11px] uppercase tracking-widest text-gray-400 mb-2.5">{copy.chooseLabel}</p>
            <div role="group" aria-labelledby="demo-chat-choose" className="flex flex-wrap gap-2">
              {remaining.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => ask(id)}
                  disabled={pending !== null}
                  data-testid={`button-demo-question-${id}`}
                  className="min-h-[44px] px-3.5 py-2 rounded-full border border-primary/35 text-left text-sm text-white/90 bg-white/[0.02] hover:bg-primary/10 hover:border-primary/70 active:scale-[0.98] transition-[background-color,border-color,transform,opacity] disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-[#141210]"
                >
                  {copy.questions[id].question}
                </button>
              ))}
            </div>
          </>
        ) : !pending && (
          <p className="text-sm text-gray-400 flex items-center gap-2"><Check size={16} className="text-primary" aria-hidden /> {copy.allAsked}</p>
        )}

        {showCta && (
          <div className="dc-in mt-4 rounded-xl border border-primary/30 bg-primary/[0.07] p-4 flex flex-col sm:flex-row sm:items-center gap-3" data-testid="demo-chat-cta">
            <div className="flex-1">
              <p className="text-sm font-semibold text-white">{copy.ctaLead}</p>
              <p className="text-xs text-gray-400 mt-0.5">{copy.ctaBody}</p>
            </div>
            <button
              type="button"
              onClick={(event) => openSetup('demo_end', event.currentTarget)}
              data-testid="button-demo-chat-setup"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-[#141210]"
            >
              {assistedSetupCopy[locale].button} <ArrowRight size={16} aria-hidden />
            </button>
          </div>
        )}

        <p className="mt-4 text-[11px] leading-relaxed text-gray-500" data-testid="text-demo-chat-disclosure">{copy.disclosure}</p>
      </div>
    </div>
  );
}

function Bubble({ side, label, children, testId }: { side: 'bot' | 'guest'; label: string; children: string; testId?: string }) {
  const guest = side === 'guest';
  return (
    <div className={`dc-in flex ${guest ? 'justify-end' : 'justify-start'}`} data-testid={testId}>
      <p
        className={`max-w-[85%] px-3.5 py-2.5 text-sm leading-relaxed ${
          guest
            ? 'rounded-2xl rounded-br-md bg-primary text-primary-foreground'
            : 'rounded-2xl rounded-bl-md bg-white/[0.07] text-gray-100 border border-white/5'
        }`}
      >
        <span className="sr-only">{label}: </span>
        {children}
      </p>
    </div>
  );
}
