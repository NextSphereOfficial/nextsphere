import React, { useRef, useEffect, useState, useCallback } from 'react';
import { flushSync } from 'react-dom';
import { Link } from 'wouter';
import { useTranslation } from '../hooks/useTranslation';
import { SEO } from '../components/SEO';
import { homeVideoSchemaForLanguage } from '../lib/homeVideoSchema';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Check, ShieldCheck, Zap, Globe2, ScanLine, Clock, PhoneOff } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { PLATFORM_URL } from '../lib/externalLinks';
import { trackAnalyticsEvent, trackCta, trackDemoOpen } from '../lib/trackCta';
import { hasAnalyticsConsent } from '../lib/analyticsConsent';
import DemoTeaser from '../components/DemoTeaser';
import DemoOverlay from '../components/DemoOverlay';
import { HomePricingOffer } from '../components/PricingOffer';
import { track } from '@vercel/analytics';
import { useAssistedSetup } from '../assisted-setup/AssistedSetupContext';
import { assistedSetupCopy } from '../assisted-setup/copy';
import PilotProgram from '../assisted-setup/PilotProgram';
import heroBedroom from '../assets/hero-warm-bedroom.webp';
import heroBedroomMobile from '../assets/hero-warm-bedroom-mobile.webp';

// --- Animation variants ---
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } }
};

// Feature cards get a blur-fade for a more premium feel
const blurFade = {
  hidden: { opacity: 0, y: 28, filter: 'blur(10px)' },
  visible: {
    opacity: 1, y: 0, filter: 'blur(0px)',
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const }
  }
};

// Stagger container for feature grid
const staggerGrid = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } }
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
      { id: 'hero',      label: 'hero' },
      { id: 'demo', label: 'demo' },
      { id: 'how-it-works', label: 'how_it_works' },
      { id: 'features',  label: 'features' },
      { id: 'pricing',   label: 'pricing' },
      { id: 'faq',       label: 'faq' },
      { id: 'final-cta', label: 'final_cta' },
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

  // Split headline: last word gets gold accent
  const heroTitle = t('hero.title');
  const lastSpace = heroTitle.lastIndexOf(' ');
  const titleMain = heroTitle.slice(0, lastSpace);
  const titleHighlight = heroTitle.slice(lastSpace + 1);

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
          mainEntity: [1, 2, 3, 4, 5, 6, 7].map(i => ({
            '@type': 'Question',
            name: t(`faq.q${i}` as any),
            acceptedAnswer: { '@type': 'Answer', text: t(`faq.a${i}` as any) },
          })),
        }]}
      />

      {/* ─── 1. HERO ─────────────────────────────────────────────── */}
      <section
        id="hero"
        ref={heroRef}
        className="relative min-h-[100vh] flex items-center bg-[#241b15] overflow-hidden"
      >
        {/* An illustrative guest room sets the welcome; a restrained veil keeps the copy clear. */}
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
        {/* Parallax background orbs */}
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

        {/* Hero content with subtle scroll drift */}
        <motion.div
          className="max-w-7xl mx-auto px-6 relative z-10 w-full pt-28 pb-12 sm:pt-36 sm:pb-24"
          style={{ y: heroContentY }}
        >
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial="hidden" animate="visible" variants={fadeUp}
              className="flex items-center justify-center mb-8"
            >
              <span className="inline-block py-1.5 px-4 rounded-full border border-primary/30 bg-primary/10 text-primary text-sm font-medium">
                ✨ {t('hero.badge')}
              </span>
            </motion.div>

            {/* Headline with gold highlight on last word */}
            <motion.h1
              initial="hidden" animate="visible" variants={fadeUp}
              className="text-[32px] sm:text-5xl md:text-7xl font-bold text-white mb-6 leading-[1.08] tracking-tight"
            >
              {titleMain}{' '}
              <span className="text-primary relative inline-block">
                {titleHighlight}
                {/* Subtle glow under the highlight word */}
                <span
                  aria-hidden
                  className="absolute -bottom-1 left-0 right-0 h-[3px] rounded-full bg-primary/40 blur-[4px]"
                />
              </span>
            </motion.h1>

            <motion.p
              initial="hidden" animate="visible" variants={fadeUp}
              className="text-base sm:text-xl text-white/90 mb-5 max-w-2xl mx-auto leading-relaxed [text-shadow:0_1px_18px_rgba(25,18,13,0.72)]"
            >
              {t('hero.subtitle')}
            </motion.p>
            <p className="mx-auto mb-8 max-w-2xl text-sm leading-relaxed text-[#f0d3a6] [text-shadow:0_1px_16px_rgba(25,18,13,0.8)]">{t('hero.boundary')}</p>

            <motion.div
              initial="hidden" animate="visible" variants={fadeUp}
              className="flex flex-col sm:flex-row gap-3 justify-center"
            >
              <button
                type="button"
                className="inline-flex items-center justify-center px-7 py-4 bg-[#241b15]/45 backdrop-blur-sm text-white border border-white/30 text-base font-semibold rounded-xl hover:bg-[#241b15]/60 transition-all"
                data-testid="hero-cta-secondary"
                onClick={(e) => openDemo('hero', e)}
              >
                {t('hero.cta.demo')}
              </button>
              <button
                type="button"
                className="inline-flex items-center justify-center px-7 py-4 bg-primary text-primary-foreground text-base font-semibold rounded-xl hover:bg-primary/90 transition-all hover:scale-[1.02] shadow-[0_0_48px_rgba(222,182,125,0.35)]"
                data-testid="hero-cta-assisted-setup"
                onClick={(event) => openSetup('hero', event.currentTarget)}
              >
                {assistedSetupCopy[lang].button}
              </button>
              <a
                href={PLATFORM_URL}
                className="inline-flex items-center justify-center px-7 py-4 bg-[#241b15]/35 text-white border border-white/35 text-base font-semibold rounded-xl hover:bg-[#241b15]/55 transition-all"
                data-testid="hero-cta-trial"
                onClick={() => trackCta('hero_primary')}
              >
                {t('hero.cta.primary')}
              </a>
            </motion.div>
            <p className="mx-auto mt-4 max-w-2xl text-xs leading-5 text-white/75 [text-shadow:0_1px_12px_rgba(25,18,13,0.8)]">
              {lang === 'it'
                ? 'Nessuna carta di credito · 14 giorni di prova · Ti aiutiamo noi a configurare'
                : 'No credit card · 14-day trial · We’ll help you set it up'}
            </p>
          </div>
        </motion.div>

        {/* Fade the room naturally into the existing dark product demo. */}
        <div className="absolute bottom-0 left-0 right-0 h-16 sm:h-32 bg-gradient-to-b from-transparent via-[#0D0D0D]/55 to-[#0D0D0D] pointer-events-none" />
      </section>

      <DemoTeaser onOpen={(e) => openDemo('teaser', e)} />
      <DemoOverlay open={demoOpen} onOpenChange={setDemoOpen} triggerRef={triggerRef} />
      <PilotProgram />

      {/* ─── 2. HOW IT WORKS ─────────────────────────────────────── */}
      <section id="how-it-works" className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-100px' }} variants={fadeUp}
            className="text-center max-w-3xl mx-auto mb-20"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">{t('howItWorks.title')}</h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-12 relative">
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
                <div className="w-24 h-24 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-8 relative">
                  <div className="absolute inset-0 rounded-full border border-primary/20 scale-[1.15] opacity-0 group-hover:opacity-100 group-hover:scale-[1.05] transition-all duration-500" />
                  <step.icon size={36} strokeWidth={1.5} />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">{step.title}</h3>
                <p className="text-gray-600 leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="text-center mt-14"
          >
            <Link href="/guida-digitale-ospiti" className="text-sm font-medium text-primary hover:text-primary/80 transition-colors">
              {t('home.howItWorks.learnMore')}
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ─── 3. FEATURES GRID ────────────────────────────────────── */}
      <section id="features" className="py-32 bg-gray-50 border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 max-w-2xl">{t('features.title')}</h2>
          </motion.div>

          <motion.div
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerGrid}
          >
            {[
              { icon: Clock,      title: t('features.f1.title'), desc: t('features.f1.desc') },
              { icon: Zap,        title: t('features.f2.title'), desc: t('features.f2.desc') },
              { icon: ScanLine,   title: t('features.f3.title'), desc: t('features.f3.desc') },
              { icon: PhoneOff,   title: t('features.f4.title'), desc: t('features.f4.desc') },
              { icon: Globe2,     title: t('features.f5.title'), desc: t('features.f5.desc') },
              { icon: ShieldCheck,title: t('features.f6.title'), desc: t('features.f6.desc') },
            ].map((feat, idx) => (
              <motion.div
                key={idx}
                variants={blurFade}
                className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/8 flex items-center justify-center text-primary mb-6">
                  <feat.icon size={24} strokeWidth={1.5} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feat.title}</h3>
                <p className="text-gray-600">{feat.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── 4. PRICING ──────────────────────────────────────────── */}
      <HomePricingOffer />

      {/* ─── 5. FAQ ──────────────────────────────────────────────── */}
      <section id="faq" className="py-32 bg-gray-50 border-t border-gray-200">
        <div className="max-w-3xl mx-auto px-6">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900">{t('faq.title')}</h2>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <Accordion type="single" collapsible className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {[1, 2, 3, 4, 5, 6, 7].map((i, idx) => (
                <AccordionItem key={i} value={`item-${idx}`} className="px-6 border-b border-gray-100 last:border-0">
                  <AccordionTrigger className="text-left font-semibold text-gray-900 hover:text-primary transition-colors py-6">
                    {t(`faq.q${i}` as any)}
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-600 leading-relaxed pb-6">
                    {t(`faq.a${i}` as any)}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </motion.div>
        </div>
      </section>

      {/* ─── 6. FINAL CTA BANNER ─────────────────────────────────── */}
      <section id="final-cta" className="py-28 bg-[#0D0D0D] relative overflow-hidden text-white">
        {/* Animated radial glow from bottom center */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 90% 70% at 50% 110%, rgba(222,182,125,0.22) 0%, transparent 65%)' }}
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        />
        {/* Subtle grid texture overlay */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.5) 1px,transparent 1px)', backgroundSize: '60px 60px' }}
        />

        <div className="max-w-3xl mx-auto px-6 relative z-10 text-center">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
          >
            {/* Stats row */}
            <motion.div
              className="flex flex-wrap items-center justify-center gap-10 mb-16"
              initial="hidden" whileInView="visible" viewport={{ once: true }}
              variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1 } } }}
            >
              {[
                { value: '24/7', label: t('cta.stat1') },
                { value: '30+', label: t('cta.stat2') },
                { value: '< 10 min', label: t('cta.stat3') },
              ].map((stat) => (
                <motion.div key={stat.value} variants={fadeUp} className="text-center">
                  <p className="text-3xl font-bold text-primary mb-1">{stat.value}</p>
                  <p className="text-sm text-gray-500 tracking-wide">{stat.label}</p>
                </motion.div>
              ))}
            </motion.div>

            <h2 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
              {t('cta.final.title')}
            </h2>
            <p className="text-gray-400 text-lg mb-10 leading-relaxed max-w-xl mx-auto">
              {t('cta.final.subtitle')}
            </p>
            <a
              href={PLATFORM_URL}
              className="inline-flex items-center justify-center px-10 py-4 bg-primary text-primary-foreground text-base font-semibold rounded-xl hover:bg-primary/90 transition-all hover:scale-[1.02] shadow-[0_0_48px_rgba(222,182,125,0.3)]"
              onClick={() => trackCta('final_banner')}
            >
              {t('nav.startFreeTrial')}
            </a>
            <p className="mt-5 text-sm text-gray-600">{t('pricing.badge')}</p>
          </motion.div>
        </div>
      </section>

    </div>
  );
}
