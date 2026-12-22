import React, { useRef, useEffect, useState, useCallback } from 'react';
import { flushSync } from 'react-dom';
import { Link } from 'wouter';
import { useTranslation } from '../hooks/useTranslation';
import { SEO } from '../components/SEO';
import { homeVideoSchemaForLanguage } from '../lib/homeVideoSchema';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ShieldCheck, ScanLine, Clock, Building2, ArrowRight } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { platformUrlWithCta } from '../lib/externalLinks';
import { trackAnalyticsEvent, trackCta, trackDemoOpen } from '../lib/trackCta';
import { hasAnalyticsConsent } from '../lib/analyticsConsent';
import DemoTeaser from '../components/DemoTeaser';
import DemoOverlay from '../components/DemoOverlay';
import HeroChatPhone from '../components/HeroChatPhone';
import { HomePricingOffer } from '../components/PricingOffer';
import { track } from '@vercel/analytics';
import { useAssistedSetup } from '../assisted-setup/AssistedSetupContext';
import { assistedSetupCopy } from '../assisted-setup/copy';
import heroBedroom from '../assets/hero-warm-bedroom.webp';
import heroBedroomMobile from '../assets/hero-warm-bedroom-mobile.webp';

// --- Animation variants ---
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } }
};

export default function Home() {
  const { t, lang } = useTranslation();
  const { openSetup } = useAssistedSetup();
  const heroRef = useRef<HTMLElement>(null);
  const [demoOpen, setDemoOpen] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);
  const openDemo = useCallback((source: 'hero' | 'teaser', e: React.MouseEvent<HTMLElement>) => {
    triggerRef.current = e.currentTarget;
    // Keep mounting and the player's first play() inside this tap's activation.
    // Mobile Safari can reject playback first requested by a later passive effect.
    flushSync(() => setDemoOpen(true));
    trackDemoOpen(source);
  }, []);

  // Section-level scroll heatmap: fire once per section when it enters the viewport
  useEffect(() => {
    const sections: { id: string; label: string }[] = [
      { id: 'hero',             label: 'hero' },
      { id: 'demo',             label: 'demo' },
      { id: 'how-it-works',     label: 'how_it_works' },
      { id: 'about',            label: 'about' },
      { id: 'pricing',          label: 'pricing' },
      { id: 'property-manager', label: 'property_manager' },
      { id: 'faq',              label: 'faq' },
    ];

    const fired = new Set<string>();
    let demoVisible = false;
    const trackVisibleDemo = () => {
      if (hasAnalyticsConsent() && demoVisible && !fired.has('demo')
        && trackAnalyticsEvent('section_view', { section: 'demo' }, 'demo_section_view')) {
        fired.add('demo');
      }
    };
    const consentEvents = ['CookiebotOnConsentReady', 'CookiebotOnAccept', 'CookiebotOnDecline', 'ns:cookie-consent-changed'];
    for (const event of consentEvents) window.addEventListener(event, trackVisibleDemo);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target.id === 'demo') {
            demoVisible = entry.isIntersecting;
            trackVisibleDemo();
            continue;
          }
          if (entry.isIntersecting) {
            const section = sections.find((s) => s.id === entry.target.id);
            if (hasAnalyticsConsent() && section && !fired.has(section.label)) {
              fired.add(section.label);
              track('section_view', { section: section.label });
            }
          }
        }
      },
      { threshold: 0.2 }
    );

    for (const s of sections) {
      const el = s.id === 'hero' ? heroRef.current : document.getElementById(s.id);
      if (el) observer.observe(el);
    }

    return () => {
      observer.disconnect();
      for (const event of consentEvents) window.removeEventListener(event, trackVisibleDemo);
    };
  }, []);

  // Scroll depth tracking: fire once per milestone (25/50/75/100%)
  useEffect(() => {
    const milestones = [25, 50, 75, 100];
    const fired = new Set<number>();

    function onScroll() {
      if (!hasAnalyticsConsent()) return;
      const scrolled = window.scrollY + window.innerHeight;
      const total = document.documentElement.scrollHeight;
      const pct = (scrolled / total) * 100;

      for (const m of milestones) {
        if (!fired.has(m) && pct >= m) {
          fired.add(m);
          track('scroll_depth', { milestone: `${m}%` });
        }
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Parallax: hero background orbs drift upward as user scrolls
  const { scrollY } = useScroll();
  const orb1Y = useTransform(scrollY, [0, 600], [0, -120]);
  const orb2Y = useTransform(scrollY, [0, 600], [0, -80]);
  const heroContentY = useTransform(scrollY, [0, 600], [0, 60]);

  const titlePrefix = t('hero.titlePrefix');
  const titleRest = t('hero.titleRest');

  return (
    <div className="w-full">
      <SEO
        title={t('meta.home.title')}
        description={t('meta.home.description')}
        canonical="https://www.nextsphere.it/"
        lang={lang}
        schema={[homeVideoSchemaForLanguage(lang), {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [1, 2, 3, 4, 5, 6, 7, 8].map(i => ({
            '@type': 'Question',
            name: t(`faq.q${i}` as any),
            acceptedAnswer: { '@type': 'Answer', text: t(`faq.a${i}` as any) },
          })),
        }]}
      />

      {/* ─── 1. TITOLO (HERO) ────────────────────────────────────── */}
      <section
        id="hero"
        ref={heroRef}
        className="relative min-h-[92dvh] sm:min-h-[100vh] flex items-center bg-[#241b15] overflow-hidden"
      >
        <picture className="absolute inset-0 pointer-events-none">
          <source media="(max-width: 640px)" srcSet={heroBedroomMobile} />
          <img
            src={heroBedroom}
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            loading="eager"
            decoding="async"
            className="h-full w-full object-cover object-center"
          />
        </picture>
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'linear-gradient(90deg, rgba(25,18,13,0.30) 0%, rgba(25,18,13,0.18) 48%, rgba(25,18,13,0.28) 100%), linear-gradient(180deg, rgba(25,18,13,0.32) 0%, rgba(25,18,13,0.10) 32%, rgba(25,18,13,0.24) 78%, rgba(13,13,13,0.86) 100%)'
          }}
        />
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ y: orb1Y, background: 'radial-gradient(ellipse 58% 57% at 50% 46%, rgba(24,17,12,0.40) 0%, rgba(24,17,12,0.17) 53%, transparent 100%)' }}
        />
        <motion.div
          className="absolute top-1/4 right-1/4 w-[600px] h-[600px] rounded-full blur-[130px] pointer-events-none"
          style={{ y: orb1Y, background: 'radial-gradient(circle, rgba(222,182,125,0.17) 0%, transparent 70%)' }}
          animate={{ scale: [1, 1.12, 1], opacity: [0.6, 0.85, 0.6] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute bottom-0 left-1/4 w-[700px] h-[450px] rounded-full blur-[110px] pointer-events-none"
          style={{ y: orb2Y, background: 'radial-gradient(circle, rgba(180,120,60,0.14) 0%, transparent 70%)' }}
          animate={{ scale: [1, 1.08, 1], opacity: [0.5, 0.7, 0.5] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
        />

        <motion.div
          className="max-w-7xl mx-auto px-5 sm:px-6 relative z-10 w-full pt-20 pb-14 sm:pt-24 sm:pb-16 lg:pt-24 lg:pb-14"
          style={{ y: heroContentY }}
        >
          <div className="grid items-center gap-7 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-10">
            <div className="max-w-2xl mx-auto text-center lg:mx-0 lg:text-left">
              <motion.h1
                initial="hidden" animate="visible" variants={fadeUp}
                className="text-[26px] sm:text-5xl lg:text-[54px] font-bold text-white mb-3.5 sm:mb-5 leading-[1.12] tracking-tight"
              >
                <span className="text-primary relative inline-block">
                  {titlePrefix}
                  <span
                    aria-hidden
                    className="absolute -bottom-1 left-0 right-0 h-[3px] rounded-full bg-primary/40 blur-[4px]"
                  />
                </span>{' '}
                {titleRest}
              </motion.h1>

              <motion.p
                initial="hidden" animate="visible" variants={fadeUp}
                className="text-[14.5px] sm:text-lg lg:text-xl text-white/90 mb-3 sm:mb-4 max-w-2xl mx-auto lg:mx-0 leading-relaxed [text-shadow:0_1px_18px_rgba(25,18,13,0.72)]"
              >
                {t('hero.subtitle')}
              </motion.p>
              <p className="mx-auto lg:mx-0 mb-5 sm:mb-7 max-w-2xl text-xs sm:text-sm leading-relaxed text-[#f0d3a6] [text-shadow:0_1px_16px_rgba(25,18,13,0.8)]">{t('hero.boundary')}</p>

              <motion.div
                initial="hidden" animate="visible" variants={fadeUp}
                className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 justify-center lg:justify-start"
              >
                <button
                  type="button"
                  className="inline-flex items-center justify-center px-6 sm:px-7 py-3 sm:py-4 bg-primary text-primary-foreground text-[15px] sm:text-base font-semibold rounded-xl hover:bg-primary/90 transition-all hover:scale-[1.02] shadow-[0_0_48px_rgba(222,182,125,0.35)]"
                  data-testid="hero-cta-assisted-setup"
                  onClick={(event) => openSetup('hero', event.currentTarget)}
                >
                  {assistedSetupCopy[lang].button}
                </button>
                <a
                  href={platformUrlWithCta('hero_prova_14_giorni')}
                  className="inline-flex items-center justify-center px-6 sm:px-7 py-3 sm:py-4 bg-[#241b15]/45 backdrop-blur-sm text-white border border-white/35 text-[15px] sm:text-base font-semibold rounded-xl hover:bg-[#241b15]/65 transition-all"
                  data-testid="hero-cta-trial"
                  onClick={() => trackCta('hero_primary')}
                >
                  {t('hero.cta.selfTrial')}
                </a>
              </motion.div>
              <p className="mx-auto lg:mx-0 mt-3 max-w-2xl text-xs leading-5 text-white/80 [text-shadow:0_1px_12px_rgba(25,18,13,0.8)]">
                {t('offer.founders.trialNote')}
              </p>
            </div>

            <div className="flex justify-center lg:justify-end">
              <HeroChatPhone lang={lang} />
            </div>
          </div>
        </motion.div>

        <div className="absolute bottom-0 left-0 right-0 h-16 sm:h-32 bg-gradient-to-b from-transparent via-[#0D0D0D]/55 to-[#0D0D0D] pointer-events-none" />
      </section>

      {/* ─── 2. DEMO ─────────────────────────────────────────────── */}
      <DemoTeaser onOpen={(e) => openDemo('teaser', e)} />
      <DemoOverlay open={demoOpen} onOpenChange={setDemoOpen} triggerRef={triggerRef} />

      {/* ─── 3. COME FUNZIONA IN 3 PASSI ─────────────────────────── */}
      <section id="how-it-works" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-100px' }} variants={fadeUp}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <h2 className="text-3xl md:text-5xl font-bold text-gray-900">{t('howItWorks.title')}</h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-10 relative">
            <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-[2px] bg-gray-100 -z-10" />

            {[
              { icon: ShieldCheck, title: t('howItWorks.step1.title'), desc: t('howItWorks.step1.desc') },
              { icon: ScanLine,    title: t('howItWorks.step2.title'), desc: t('howItWorks.step2.desc') },
              { icon: Clock,       title: t('howItWorks.step3.title'), desc: t('howItWorks.step3.desc') },
            ].map((step, idx) => (
              <motion.div
                key={idx}
                initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }}
                variants={fadeUp}
                transition={{ delay: idx * 0.1 }}
                className="flex flex-col items-center text-center group"
              >
                <div className="w-20 h-20 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-6 relative">
                  <div className="absolute inset-0 rounded-full border border-primary/20 scale-[1.15] opacity-0 group-hover:opacity-100 group-hover:scale-[1.05] transition-all duration-500" />
                  <step.icon size={32} strokeWidth={1.5} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{step.title}</h3>
                <p className="text-gray-600 leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 4. CHI SONO (TESTO BREVE DA /ABOUT) ─────────────────── */}
      <section id="about" className="py-20 bg-[#f7f4ee] border-y border-[#e8dfd1]">
        <div className="max-w-4xl mx-auto px-6">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} variants={fadeUp}
            className="rounded-[28px] border border-[#e5dac8] bg-[#fbfaf7] p-7 sm:p-10"
          >
            <span aria-hidden="true" className="mb-5 block h-px w-12 bg-[#c9a66b]" />
            <h2 className="text-2xl sm:text-3xl font-bold text-[#191815] tracking-tight mb-5">
              {t('about.title')}
            </h2>
            <div className="space-y-4 text-[#4f4c46] text-base sm:text-[17px] leading-relaxed">
              <p>{t('about.p1')}</p>
              <p>{t('about.p8')} {t('about.p9')} {t('about.p10')}</p>
              <p className="font-medium text-[#28251f]">{t('about.p14')}</p>
            </div>
            <Link
              href="/about"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#8f6d45] hover:text-[#6f5231] transition-colors"
            >
              {t('about.footerLink')} <ArrowRight size={15} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ─── 5. PREZZO ───────────────────────────────────────────── */}
      <HomePricingOffer />

      {/* ─── 6. GESTORI CON PIÙ APPARTAMENTI ─────────────────────── */}
      <section id="property-manager" className="py-20 bg-white border-t border-gray-200">
        <div className="max-w-5xl mx-auto px-6">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} variants={fadeUp}
            className="rounded-[28px] border border-[#e5dac8] bg-[#171411] p-7 sm:p-10 text-white grid gap-8 md:grid-cols-[1fr_auto] md:items-center"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-primary/15 text-primary flex items-center justify-center mb-5">
                <Building2 size={24} strokeWidth={1.6} />
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white leading-tight mb-4">
                {t('propertyManager.title')}
              </h2>
              <p className="text-white/80 text-base sm:text-lg leading-relaxed max-w-2xl">
                {t('propertyManager.body')}
              </p>
              <p className="mt-4 text-sm font-medium text-[#e5c493]">
                {t('propertyManager.priceNote')}
              </p>
            </div>
            <button
              type="button"
              onClick={(event) => openSetup('property_manager', event.currentTarget)}
              data-testid="button-property-manager"
              className="inline-flex min-h-12 w-full md:w-auto md:min-w-[220px] items-center justify-center rounded-xl bg-[#deb67d] px-6 py-3.5 text-sm font-semibold text-[#171411] shadow-sm transition-colors hover:bg-[#e7c38e]"
            >
              {t('propertyManager.cta')}
            </button>
          </motion.div>
        </div>
      </section>

      {/* ─── 7. FAQ ──────────────────────────────────────────────── */}
      <section id="faq" className="py-24 bg-gray-50 border-t border-gray-200">
        <div className="max-w-3xl mx-auto px-6">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="text-center mb-14"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">{t('faq.title')}</h2>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <Accordion type="single" collapsible className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i, idx) => (
                <AccordionItem key={i} value={`item-${idx}`} className="px-6 border-b border-gray-100 last:border-0">
                  <AccordionTrigger className="text-left font-semibold text-gray-900 hover:text-primary transition-colors py-5">
                    {t(`faq.q${i}` as any)}
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-600 leading-relaxed pb-5">
                    {t(`faq.a${i}` as any)}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
