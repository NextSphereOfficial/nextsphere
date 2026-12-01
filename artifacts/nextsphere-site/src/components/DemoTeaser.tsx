import React, { useEffect, useRef } from 'react';
import { Play } from 'lucide-react';
import { useTranslation } from '../hooks/useTranslation';
import DemoChat from './demo-chat/DemoChat';
import { demoChatContent } from './demo-chat/demoChatContent';

export default function DemoTeaser({ onOpen }: { onOpen: (e: React.MouseEvent<HTMLElement>) => void }) {
  const { t, lang } = useTranslation();
  const copy = demoChatContent[lang === 'en' ? 'en' : 'it'];
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    let frame = 0;
    const scrollToDemo = () => {
      if (window.location.hash !== '#demo') return;
      frame = window.requestAnimationFrame(() => section.current?.scrollIntoView({ block: 'start', behavior: 'instant' }));
    };
    scrollToDemo();
    window.addEventListener('hashchange', scrollToDemo);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', scrollToDemo);
    };
  }, []);
  return (
    <section id="demo" ref={section} className="bg-[#0D0D0D] text-white px-6 pb-20 pt-4 scroll-mt-24">
      <div className="max-w-5xl mx-auto grid lg:grid-cols-[1fr_1.15fr] gap-8 lg:gap-x-12 lg:gap-y-6 items-end">
        <div className="text-center lg:text-left">
          <p className="text-primary text-xs font-semibold uppercase tracking-widest mb-2">{copy.eyebrow}</p>
          <h2 className="text-2xl sm:text-3xl font-bold mb-3">{copy.title}</h2>
          <p className="text-gray-400 text-sm sm:text-base mb-6">{copy.subtitle}</p>

        </div>

        <div className="lg:col-start-2 lg:row-start-1 lg:row-span-2"><DemoChat /></div>

        <div className="flex flex-col items-center lg:items-start gap-2 text-center lg:text-left lg:col-start-1 lg:row-start-2 lg:self-start lg:rounded-xl lg:border lg:border-white/10 lg:bg-white/[0.03] lg:p-4">
          <p className="text-sm text-gray-300">{copy.videoLead} <span className="hidden lg:inline text-gray-500">{t('demo.subtitle')}</span></p>
          <VideoButton onOpen={onOpen} label={t('demo.open')} meta={t('demo.teaser.meta')} />
        </div>
      </div>
    </section>
  );
}

function VideoButton({ onOpen, label, meta }: { onOpen: (e: React.MouseEvent<HTMLElement>) => void; label: string; meta: string }) {
  return (
    <div className="flex items-center gap-3 flex-wrap justify-center">
      <button
        type="button"
        onClick={onOpen}
        data-testid="demo-teaser-open"
        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 border border-primary/50 text-primary font-semibold rounded-xl hover:bg-primary/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Play size={16} aria-hidden /> {label}
      </button>
      <span className="text-xs text-gray-500">{meta}</span>
    </div>
  );
}
