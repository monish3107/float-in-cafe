import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  Clock,
  ExternalLink,
  Instagram,
  Facebook,
  MapPin,
  Menu as MenuIcon,
  MessageCircle,
  Phone,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { SectionId, SiteData } from '../data/siteTypes.ts';
import { FONT_PRESETS } from '../data/defaultSiteData.ts';
import {
  DropletIcon,
  LifeRingIcon,
  WaveDivider,
  WaveMarkIcon,
} from './PoolIcons.tsx';
import {
  PoolCursor,
  PoolPreloader,
  RippleButton,
  SurfacingHeading,
} from './AquaticEffects.tsx';
import { HighlightsSection, MenuSection } from './MenuSection.tsx';
import { GalleryLightbox, GallerySection } from './GallerySection.tsx';
import { MediaImage } from './MediaImage.tsx';
import { useUnderwaterAmbience } from '../hooks/useUnderwaterAmbience.ts';

function safeExternalUrl(url: string | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

function safeEmbedUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  let trimmed = raw.trim();
  if (!trimmed) return null;
  // If an entire <iframe ...> snippet was pasted, extract the src attribute
  const iframeSrcMatch = trimmed.match(/src=["']([^"']+)["']/i);
  if (iframeSrcMatch) {
    trimmed = iframeSrcMatch[1].trim();
  } else {
    // Strip accidentally pasted trailing HTML attributes (e.g. `..." width="600"...`)
    const quoteIdx = trimmed.indexOf('"');
    if (quoteIdx > 0) trimmed = trimmed.slice(0, quoteIdx).trim();
    const singleQuoteIdx = trimmed.indexOf("'");
    if (singleQuoteIdx > 0) trimmed = trimmed.slice(0, singleQuoteIdx).trim();
  }
  return safeExternalUrl(trimmed);
}

export function PublicSite({
  data,
  onNavigateAdmin,
  previewMode = false,
}: {
  data: SiteData;
  onNavigateAdmin?: () => void;
  previewMode?: boolean;
}) {
  const [preloaderDone, setPreloaderDone] = useState(previewMode);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const defaultMenuCategory =
    data.menuCategories.find(
      (c) => c.id === 'fries' || c.name.trim().toLowerCase() === 'fries',
    )?.id ||
    data.menuCategories[0]?.id ||
    'all';
  const [activeCategory, setActiveCategory] = useState(defaultMenuCategory);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [sipZoomIdx, setSipZoomIdx] = useState<number | null>(null);
  const heroRef = useRef<HTMLElement>(null);
  const { enabled: audioEnabled, toggle: toggleAudio } = useUnderwaterAmbience();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const heroFloatY = useTransform(scrollYProgress, [0, 1], ['0%', '-14%']);

  const fontPreset = useMemo(
    () => FONT_PRESETS.find((p) => p.id === data.theme.fontPreset) || FONT_PRESETS[0],
    [data.theme.fontPreset],
  );

  // Scroll state for frosted glass header
  useEffect(() => {
    if (previewMode) return;
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [previewMode]);

  // Apply theme CSS variables cleanly
  const themeStyle = useMemo(
    () =>
      ({
        '--pool-deep': data.theme.deepColor,
        '--pool-navy': data.theme.primaryColor,
        '--pool-surface': data.theme.surfaceColor,
        '--pool-accent': data.theme.accentColor,
        '--pool-sky': data.theme.skyColor,
        '--font-display': fontPreset.displayFont,
        '--font-body': fontPreset.bodyFont,
      }) as React.CSSProperties,
    [data.theme, fontPreset],
  );

  const visibleSections = useMemo(
    () => data.sections.filter((s) => s.visible),
    [data.sections],
  );

  const navSections = useMemo(
    () =>
      data.sections
        .filter((s) => {
          if (!s.visible || !s.showInNav) return false;
          if (s.id === 'reviews' && data.reviews.length === 0) return false;
          return true;
        })
        .slice(0, 5),
    [data.sections, data.reviews.length],
  );

  const scrollToSection = (id: SectionId) => {
    setMobileMenuOpen(false);
    if (previewMode) {
      const container = document.getElementById(`preview-${id}`);
      container?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectMenuCategory = (categoryId: string) => {
    setActiveCategory(categoryId);
    scrollToSection('menu');
  };

  const sipLightboxItems = useMemo(
    () =>
      data.signatureSips.cards.map((c) => ({
        id: c.id,
        image: c.image,
        title: c.title,
        caption: `${c.subtitle} · ${c.startingPrice} — ${c.description}`,
        category: 'menu' as const,
      })),
    [data.signatureSips.cards],
  );

  const instagramHref = safeExternalUrl(data.business.instagramUrl);
  const facebookHref = safeExternalUrl(data.business.facebookUrl);
  const mapsHref = safeExternalUrl(data.business.googleMapsUrl);
  const mapsEmbedHref = safeEmbedUrl(data.business.googleMapsEmbedUrl);
  const phoneClean = data.business.phone.replace(/[^\d+]/g, '');
  const whatsappDigits = (data.business.whatsappNumber || '').replace(/\D/g, '');
  const whatsappHref =
    whatsappDigits.length >= 8
      ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
          data.business.whatsappMessage ||
            `Hi ${data.business.name}! I would like to inquire about your menu.`,
        )}`
      : null;
  const hasFindUsDetails = Boolean(
    data.business.address.trim() ||
      data.business.phone.trim() ||
      data.business.openingHours.trim() ||
      whatsappHref ||
      mapsHref ||
      mapsEmbedHref,
  );

  // Subtle decorative rising bubbles for footer (stable positions, no hydration flicker)
  const bubbles = useMemo(
    () =>
      [
        { left: '8%', size: 8, dur: '11s', delay: '0s', drift: '14px' },
        { left: '20%', size: 12, dur: '13s', delay: '2s', drift: '-12px' },
        { left: '34%', size: 6, dur: '9s', delay: '1.2s', drift: '18px' },
        { left: '52%', size: 10, dur: '12s', delay: '3.5s', drift: '-10px' },
        { left: '68%', size: 14, dur: '15s', delay: '0.8s', drift: '16px' },
        { left: '82%', size: 7, dur: '10s', delay: '2.7s', drift: '-14px' },
        { left: '92%', size: 11, dur: '14s', delay: '4s', drift: '10px' },
      ] as const,
    [],
  );

  const renderSection = (sectionId: SectionId) => {
    switch (sectionId) {
      case 'hero':
        return (
          <section
            key="hero"
            id={previewMode ? 'preview-hero' : 'hero'}
            ref={heroRef}
            className="relative min-h-[100svh] flex flex-col justify-end overflow-x-clip bg-[#06152D]"
          >
            {/* Parallax real interior photo */}
            <motion.div
              style={previewMode ? undefined : { y: heroBgY }}
              className="absolute inset-0 overflow-hidden"
            >
              <MediaImage
                src={data.hero.backgroundImage}
                alt={`${data.business.name} pool-themed interior`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center pool-photo scale-105"
              />
              {/* Measured contrast scrims */}
              <div className="absolute inset-0 bg-gradient-to-b from-[#06152D]/78 via-[#06152D]/48 to-[#06152D]" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#06152D]/88 via-[#06152D]/52 to-transparent" />
              <div className="pointer-events-none absolute inset-0 pool-caustics" />
            </motion.div>

            {/* Floating secondary ceiling photo accent on large viewports */}
            {data.hero.secondaryImage && (
              <motion.div
                style={previewMode ? undefined : { y: heroFloatY }}
                initial={previewMode ? false : { opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.9, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="hidden lg:block absolute right-10 xl:right-16 top-28 xl:top-32 w-[280px] xl:w-[320px] aspect-[3/4] rounded-3xl overflow-hidden border border-sky-300/25 shadow-[0_24px_60px_rgba(2,12,27,0.72)] animate-float-bob"
              >
                <MediaImage
                  src={data.hero.secondaryImage}
                  alt="Upside-down water ceiling decor"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover pool-photo"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06152D]/70 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="font-script text-xl text-[#FB923C] leading-none">look up!</p>
                  <p className="text-xs text-white/90 mt-1">Upside-down water ceiling & floats</p>
                </div>
              </motion.div>
            )}

            {/* Main hero copy */}
            <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8 pt-32 pb-20 sm:pb-24">
              <motion.p
                initial={previewMode ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.08 }}
                className="inline-flex items-center gap-2 text-sm font-medium text-sky-200 mb-4"
              >
                <DropletIcon className="w-4 h-4 text-[#F97316]" />
                <span>{data.hero.eyebrow}</span>
              </motion.p>

              <motion.h1
                initial={previewMode ? false : { opacity: 0, y: 26, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.8, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="font-display font-extrabold text-white tracking-tight headline-balance max-w-2xl"
                style={{ fontSize: 'clamp(2.6rem, 6.2vw, 5.2rem)', lineHeight: 1.03 }}
              >
                {data.hero.headline}
              </motion.h1>

              <motion.p
                initial={previewMode ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.28 }}
                className="mt-5 max-w-xl text-base sm:text-lg text-slate-200 leading-relaxed"
              >
                {data.hero.subheadline}
              </motion.p>

              <motion.div
                initial={previewMode ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.38 }}
                className="mt-8 flex flex-wrap items-center gap-4"
              >
                <RippleButton size="lg" onClick={() => scrollToSection('menu')}>
                  {data.hero.primaryCtaText}
                </RippleButton>
                <RippleButton
                  variant="secondary"
                  size="lg"
                  onClick={() => scrollToSection('findUs')}
                >
                  {data.hero.secondaryCtaText}
                </RippleButton>
              </motion.div>

              <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-sky-200/80">
                <span>100% Vegetarian Kitchen</span>
                <span aria-hidden="true">·</span>
                <span>Non-Alcoholic Mocktails</span>
                <span aria-hidden="true">·</span>
                <span>Walk-In Friendly</span>
              </div>
            </div>

            <WaveDivider fill={data.theme.primaryColor} className="relative z-10 -mb-px" />
          </section>
        );

      case 'highlights':
        return (
          <div key="highlights" id={previewMode ? 'preview-highlights' : undefined}>
            <HighlightsSection
              heading={data.highlightsHeading}
              intro={data.highlightsIntro}
              items={data.menuItems}
              categories={data.menuCategories}
              onSelectCategory={handleSelectMenuCategory}
            />
          </div>
        );

      case 'menu':
        return (
          <div key="menu" id={previewMode ? 'preview-menu' : undefined}>
            <WaveDivider fill={data.theme.deepColor} className="bg-[#0A1E3F] -mb-px" />
            <MenuSection
              heading={data.menuHeading}
              intro={data.menuIntro}
              categories={data.menuCategories}
              items={data.menuItems}
              activeCategory={activeCategory}
              onChangeCategory={setActiveCategory}
            />
          </div>
        );

      case 'experience': {
        const activeChapter =
          data.experience.chapters[activeChapterIdx] || data.experience.chapters[0];
        if (!activeChapter) return null;
        return (
          <section
            key="experience"
            id={previewMode ? 'preview-experience' : 'experience'}
            className="relative py-20 sm:py-28 bg-[#0A1E3F] pool-tiles overflow-x-clip"
          >
            <div className="pointer-events-none absolute inset-0 pool-caustics-alt" />
            <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
              <div className="max-w-2xl mb-12">
                <p className="inline-flex items-center gap-2 text-sm font-medium text-sky-300/90 mb-2">
                  <WaveMarkIcon className="w-5 h-2.5 text-[#F97316]" />
                  <span>Step Inside</span>
                </p>
                <SurfacingHeading className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
                  {data.experience.heading}
                </SurfacingHeading>
                <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
                  {data.experience.intro}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                {/* Interactive story chapters */}
                <div className="lg:col-span-5 space-y-4">
                  {data.experience.chapters.map((chapter, idx) => {
                    const isActive = idx === activeChapterIdx;
                    return (
                      <button
                        key={chapter.id}
                        type="button"
                        onClick={() => setActiveChapterIdx(idx)}
                        className={`w-full text-left rounded-2xl border p-6 transition-all duration-300 cursor-pointer ${
                          isActive
                            ? 'border-[#F97316]/60 bg-[#0E2750] shadow-[0_14px_32px_rgba(2,12,27,0.45)]'
                            : 'border-white/10 bg-[#06152D]/45 hover:border-sky-300/35 hover:bg-[#0E2750]/55'
                        }`}
                      >
                        <p
                          className={`text-xs font-semibold mb-1.5 ${
                            isActive ? 'text-[#FB923C]' : 'text-sky-300/75'
                          }`}
                        >
                          {chapter.label}
                        </p>
                        <h3 className="font-display text-xl font-bold text-white leading-snug">
                          {chapter.title}
                        </h3>
                        <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                          {chapter.body}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Sticky visual frame */}
                <div className="lg:col-span-7 lg:sticky lg:top-28">
                  <div className="relative aspect-[4/3] sm:aspect-[16/11] w-full overflow-hidden rounded-3xl border border-sky-300/20 bg-[#06152D] shadow-[0_24px_60px_rgba(2,12,27,0.55)]">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={activeChapter.id}
                        src={activeChapter.image}
                        alt={activeChapter.title}
                        initial={{ opacity: 0.2, scale: 1.04 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0.2, scale: 0.98 }}
                        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover pool-photo"
                      />
                    </AnimatePresence>
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06152D]/82 via-transparent to-transparent" />
                    <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between gap-4">
                      <div>
                        <p className="text-xs text-sky-300 font-medium">{activeChapter.label}</p>
                        <p className="font-display text-lg sm:text-xl font-bold text-white">
                          {activeChapter.title}
                        </p>
                      </div>
                      <LifeRingIcon className="w-8 h-8 text-white/90 shrink-0 hidden sm:block" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
      }

      case 'about':
        return (
          <section
            key="about"
            id={previewMode ? 'preview-about' : 'about'}
            className="relative py-20 sm:py-28 bg-[#06152D] overflow-x-clip"
          >
            <div className="pointer-events-none absolute inset-0 pool-caustics opacity-55" />
            <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                {/* Dual real photo collage */}
                <div className="lg:col-span-6 grid grid-cols-12 gap-4 items-end">
                  <div className="col-span-7 overflow-hidden rounded-2xl border border-sky-300/20 aspect-[3/4]">
                    <MediaImage
                      src={data.about.primaryImage}
                      alt="Float-In Cafe seating area"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover pool-photo"
                    />
                  </div>
                  <div className="col-span-5 overflow-hidden rounded-2xl border border-orange-400/25 aspect-[3/4] mb-6 sm:mb-10">
                    <MediaImage
                      src={data.about.secondaryImage}
                      alt="Table with pizza, garlic bread and pool decor"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover pool-photo"
                    />
                  </div>
                </div>

                {/* Story */}
                <div className="lg:col-span-6">
                  <p className="inline-flex items-center gap-2 text-sm font-medium text-sky-300/90 mb-2">
                    <WaveMarkIcon className="w-5 h-2.5 text-[#F97316]" />
                    <span>Our Story</span>
                  </p>
                  <SurfacingHeading className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
                    {data.about.heading}
                  </SurfacingHeading>
                  <p className="mt-5 text-base text-slate-200 leading-relaxed">
                    {data.about.story}
                  </p>
                  {data.about.secondParagraph && (
                    <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
                      {data.about.secondParagraph}
                    </p>
                  )}

                  {data.about.statItems.length > 0 && (
                    <dl className="mt-8 pt-6 border-t border-white/10 grid grid-cols-3 gap-4">
                      {data.about.statItems.map((st) => (
                        <div key={st.label}>
                          <dt className="text-xs text-sky-200/75">{st.label}</dt>
                          <dd className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#FB923C] tabular-nums">
                            {st.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>
              </div>
            </div>
          </section>
        );

      case 'signatureSips':
        return (
          <section
            key="signatureSips"
            id={previewMode ? 'preview-signatureSips' : 'signatureSips'}
            className="relative py-20 sm:py-28 bg-[#0A1E3F] pool-tiles overflow-x-clip"
          >
            <div className="pointer-events-none absolute inset-0 pool-caustics-alt" />
            <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
                <div>
                  <p className="inline-flex items-center gap-2 text-sm font-medium text-sky-300/90 mb-2">
                    <WaveMarkIcon className="w-5 h-2.5 text-[#F97316]" />
                    <span>All Non-Alcoholic · Menu Boards</span>
                  </p>
                  <SurfacingHeading className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
                    {data.signatureSips.heading}
                  </SurfacingHeading>
                </div>
                <p className="max-w-md text-sm sm:text-base text-slate-300 leading-relaxed">
                  {data.signatureSips.intro}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                {data.signatureSips.cards.map((card, idx) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => setSipZoomIdx(idx)}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-sky-300/15 bg-[#06152D]/85 text-left transition-all duration-300 hover:-translate-y-1.5 hover:border-orange-400/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] cursor-pointer"
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#06152D]">
                      <MediaImage
                        src={card.image}
                        alt={`${card.title} menu board`}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06152D] via-transparent to-transparent" />
                      <span className="absolute right-4 top-4 text-xs font-medium text-white bg-[#06152D]/75 backdrop-blur-sm border border-white/15 px-3 py-1 rounded-full">
                        Tap to zoom
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-sky-300/85 mb-1.5">
                          <span>{card.subtitle}</span>
                          <span className="font-semibold text-[#FB923C] tabular-nums">
                            {card.startingPrice}
                          </span>
                        </div>
                        <h3 className="font-display text-xl font-bold text-white">{card.title}</h3>
                        <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                          {card.description}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>
        );

      case 'gallery':
        return (
          <div key="gallery" id={previewMode ? 'preview-gallery' : undefined}>
            <GallerySection
              heading={data.galleryHeading}
              intro={data.galleryIntro}
              items={data.gallery}
            />
          </div>
        );

      case 'reviews':
        // Strictly hidden until owner supplies real reviews!
        if (data.reviews.length === 0) return null;
        return (
          <section
            key="reviews"
            id={previewMode ? 'preview-reviews' : 'reviews'}
            className="relative py-20 sm:py-28 bg-[#06152D]"
          >
            <div className="mx-auto max-w-6xl px-5 sm:px-8">
              <SurfacingHeading className="text-3xl sm:text-5xl font-bold tracking-tight text-white mb-10">
                {data.reviewsHeading}
              </SurfacingHeading>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.reviews.map((rev) => {
                  const sourceHref = safeExternalUrl(rev.sourceUrl);
                  return (
                    <article
                      key={rev.id}
                      className="flex flex-col justify-between rounded-2xl border border-sky-300/15 bg-[#0E2750]/75 p-6"
                    >
                      <div>
                        <div className="flex items-center gap-1 mb-3" aria-label={`${rev.rating} out of 5 stars`}>
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < rev.rating
                                  ? 'fill-[#F97316] text-[#F97316]'
                                  : 'text-slate-600'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                          “{rev.text}”
                        </p>
                      </div>
                      <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-2 text-xs text-sky-200/75">
                        <div>
                          <span className="font-semibold text-white">{rev.author}</span>
                          {rev.date && (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span>{rev.date}</span>
                            </>
                          )}
                        </div>
                        {sourceHref ? (
                          <a
                            href={sourceHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-sky-300 hover:text-[#FB923C]"
                          >
                            {rev.source}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <span>{rev.source}</span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        );

      case 'findUs':
        return (
          <section
            key="findUs"
            id={previewMode ? 'preview-findUs' : 'findUs'}
            className="relative py-20 sm:py-28 bg-[#06152D] overflow-x-clip"
          >
            <div className="pointer-events-none absolute inset-0 pool-caustics opacity-55" />
            <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                {/* Storefront image */}
                <div className="relative lg:col-span-6 min-h-[300px] sm:min-h-[380px] lg:min-h-[440px] overflow-hidden rounded-3xl border border-sky-300/20 bg-[#0E2750]">
                  <MediaImage
                    src={data.storefrontImage}
                    alt={`${data.business.name} storefront`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full min-h-[300px] sm:min-h-[380px] lg:absolute lg:inset-0 lg:min-h-0 object-cover object-center pool-photo"
                  />
                </div>

                {/* Details panel */}
                <div className="lg:col-span-6 flex flex-col justify-center">
                  <p className="inline-flex items-center gap-2 text-sm font-medium text-sky-300/90 mb-2">
                    <WaveMarkIcon className="w-5 h-2.5 text-[#F97316]" />
                    <span>{data.business.hindiName || 'Walk-In Café'}</span>
                  </p>
                  <SurfacingHeading className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
                    {data.findUsHeading}
                  </SurfacingHeading>
                  <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
                    {data.findUsIntro}
                  </p>

                  {hasFindUsDetails ? (
                    <div className="mt-8 space-y-4">
                      {data.business.address && (
                        <div className="flex items-start gap-3.5 text-slate-200">
                          <MapPin className="w-5 h-5 text-[#F97316] shrink-0 mt-0.5" />
                          <div>
                            <p className="font-medium text-white">{data.business.address}</p>
                            {data.business.cityNeighbourhood && (
                              <p className="text-sm text-sky-200/75">
                                {data.business.cityNeighbourhood}
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                      {data.business.openingHours && (
                        <div className="flex items-start gap-3.5 text-slate-200">
                          <Clock className="w-5 h-5 text-[#F97316] shrink-0 mt-0.5" />
                          <p className="text-white">{data.business.openingHours}</p>
                        </div>
                      )}
                      {data.business.phone && (
                        <div className="flex items-center gap-3.5">
                          <Phone className="w-5 h-5 text-[#F97316] shrink-0" />
                          <a
                            href={`tel:${phoneClean}`}
                            className="text-lg font-display font-bold text-white hover:text-[#FB923C] tabular-nums transition-colors"
                          >
                            {data.business.phone}
                          </a>
                        </div>
                      )}

                      <div className="pt-4 flex flex-wrap gap-3">
                        {whatsappHref && (
                          <a
                            href={whatsappHref}
                            target={previewMode ? undefined : '_blank'}
                            rel="noopener noreferrer"
                            onClick={previewMode ? (e) => e.preventDefault() : undefined}
                            className="inline-flex items-center gap-2 rounded-full bg-[#16A34A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#15803D] transition-colors"
                          >
                            <MessageCircle className="w-4 h-4" />
                            Chat on WhatsApp
                          </a>
                        )}
                        {mapsHref && (
                          <a
                            href={mapsHref}
                            target={previewMode ? undefined : '_blank'}
                            rel="noopener noreferrer"
                            onClick={previewMode ? (e) => e.preventDefault() : undefined}
                            className="inline-flex items-center gap-2 rounded-full bg-[#F97316] px-6 py-3 text-sm font-semibold text-white hover:bg-[#FB923C] transition-colors"
                          >
                            Get Directions
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                        {data.business.phone && (
                          <a
                            href={`tel:${phoneClean}`}
                            onClick={previewMode ? (e) => e.preventDefault() : undefined}
                            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/18 transition-colors"
                          >
                            Call Café
                          </a>
                        )}
                      </div>

                    </div>
                  ) : (
                    <div className="mt-8 rounded-2xl border border-dashed border-sky-300/25 bg-[#0E2750]/45 p-6">
                      <p className="font-display text-lg font-semibold text-white">
                        Look for the blue facade & pineapple mascot
                      </p>
                      <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                        Exact street address, phone number, opening hours, and map pin are being
                        added shortly. Owners can add them anytime from the site manager.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {mapsEmbedHref && (
                <div className="mt-8 sm:mt-10 overflow-hidden rounded-3xl border border-sky-300/20 bg-[#0E2750] aspect-[16/9] sm:aspect-[21/9] min-h-[260px] max-h-[420px]">
                  <iframe
                    src={mapsEmbedHref}
                    title={`${data.business.name} map`}
                    className="h-full w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              )}
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        style={themeStyle}
        className="relative min-h-screen bg-[#06152D] text-white selection:bg-orange-500/40"
      >
        {/* Subtle tactile film grain */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[5] pool-grain opacity-75"
        />

        {!previewMode && <PoolCursor />}

        {!previewMode && !preloaderDone && (
          <PoolPreloader
            logoUrl={data.business.logoUrl}
            cafeName={data.business.name}
            onDone={() => setPreloaderDone(true)}
          />
        )}

        {/* Sticky 3-Zone Top Navigation */}
        <header
          className={`${
            previewMode ? 'sticky' : 'fixed'
          } top-0 inset-x-0 z-50 transition-all duration-300 ${
            scrolled || previewMode
              ? 'bg-[#06152D]/82 backdrop-blur-xl border-b border-sky-300/15'
              : 'bg-gradient-to-b from-[#06152D]/75 to-transparent border-b border-transparent'
          }`}
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-8">
            {/* Zone 1: Brand lockup */}
            <a
              href={previewMode ? undefined : '#hero'}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('hero');
              }}
              className="flex items-center gap-3 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded-lg"
            >
              <span className="h-9 w-9 sm:h-10 sm:w-10 rounded-full overflow-hidden ring-2 ring-orange-400/75 bg-white shrink-0">
                <img
                  src={data.business.logoUrl}
                  alt={data.business.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover scale-105"
                />
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-white">
                {data.business.name}
              </span>
            </a>

            {/* Zone 2: Clean single-line text nav links */}
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-7 text-sm font-medium text-sky-100/85"
            >
              {navSections.map((sec) => (
                <a
                  key={sec.id}
                  href={previewMode ? undefined : `#${sec.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(sec.id);
                  }}
                  className="group relative py-1 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {sec.navLabel}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#F97316] scale-x-0 origin-left transition-transform duration-200 group-hover:scale-x-100"
                  />
                </a>
              ))}
            </nav>

            {/* Zone 3: 1 primary CTA + mobile toggle */}
            <div className="flex items-center gap-2 shrink-0">
              <RippleButton
                size="sm"
                className="hidden sm:inline-flex"
                onClick={() => scrollToSection('menu')}
              >
                {data.hero.primaryCtaText}
              </RippleButton>
              <button
                type="button"
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="md:hidden h-10 w-10 rounded-full border border-white/20 bg-white/5 flex items-center justify-center text-white cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.nav
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                aria-label="Mobile navigation"
                className="md:hidden border-t border-white/10 bg-[#06152D]/96 backdrop-blur-xl px-5 py-4 space-y-1"
              >
                {navSections.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => scrollToSection(sec.id)}
                    className="block w-full text-left px-3 py-3 rounded-lg text-base font-medium text-sky-100 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    {sec.navLabel}
                  </button>
                ))}
              </motion.nav>
            )}
          </AnimatePresence>
        </header>

        {/* Main Sections */}
        <main>{visibleSections.map((sec) => renderSection(sec.id))}</main>

        {/* Footer with gentle rising bubbles */}
        <footer className="relative overflow-hidden bg-gradient-to-b from-[#06152D] via-[#041024] to-[#020814] border-t border-sky-300/12">
          {/* Rising bubble particles */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {bubbles.map((b, i) => (
              <span
                key={i}
                className="absolute -bottom-6 rounded-full border border-sky-300/35 bg-sky-300/10 animate-bubble-rise"
                style={
                  {
                    left: b.left,
                    width: b.size,
                    height: b.size,
                    '--dur': b.dur,
                    '--delay': b.delay,
                    '--drift': b.drift,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8 py-14 sm:py-16">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
              <div className="md:col-span-5">
                <div className="flex items-center gap-3.5">
                  <span className="h-12 w-12 rounded-full overflow-hidden ring-2 ring-orange-400/75 bg-white shrink-0">
                    <img
                      src={data.business.logoUrl}
                      alt={data.business.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover scale-105"
                    />
                  </span>
                  <div>
                    <p className="font-display text-xl font-bold text-white leading-none">
                      {data.business.name}
                    </p>
                    {data.business.hindiName && (
                      <p className="text-sm text-sky-300/80 mt-1">{data.business.hindiName}</p>
                    )}
                  </div>
                </div>
                <p className="mt-4 text-sm text-slate-300 leading-relaxed max-w-sm">
                  {data.footerTagline}
                </p>

                {/* Optional underwater ambience sound toggle (off by default) */}
                {!previewMode && (
                  <button
                    type="button"
                    onClick={toggleAudio}
                    className="mt-5 inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-white/5 px-4 py-2 text-xs font-medium text-sky-200 hover:border-[#F97316]/60 hover:text-white transition-colors cursor-pointer"
                  >
                    {audioEnabled ? (
                      <Volume2 className="w-4 h-4 text-[#FB923C]" />
                    ) : (
                      <VolumeX className="w-4 h-4 text-sky-300/75" />
                    )}
                    <span>{audioEnabled ? 'Pool Ambience: On' : 'Pool Ambience: Off'}</span>
                  </button>
                )}
              </div>

              <div className="md:col-span-4">
                <p className="font-display text-sm font-semibold text-white mb-4">Quick Links</p>
                <ul className="space-y-2.5 text-sm text-slate-300">
                  {navSections.map((sec) => (
                    <li key={sec.id}>
                      <button
                        type="button"
                        onClick={() => scrollToSection(sec.id)}
                        className="hover:text-[#FB923C] transition-colors cursor-pointer"
                      >
                        {sec.navLabel}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="md:col-span-3">
                <p className="font-display text-sm font-semibold text-white mb-4">Visit & Connect</p>
                <div className="space-y-2.5 text-sm text-slate-300">
                  {data.business.address && <p>{data.business.address}</p>}
                  {data.business.openingHours && <p>{data.business.openingHours}</p>}
                  {data.business.phone && (
                    <a
                      href={`tel:${phoneClean}`}
                      onClick={previewMode ? (e) => e.preventDefault() : undefined}
                      className="block hover:text-[#FB923C] tabular-nums transition-colors"
                    >
                      {data.business.phone}
                    </a>
                  )}
                  {(instagramHref || facebookHref) && (
                    <div className="flex items-center gap-3 pt-2">
                      {instagramHref && (
                        <a
                          href={instagramHref}
                          target={previewMode ? undefined : '_blank'}
                          rel="noopener noreferrer"
                          aria-label="Instagram"
                          onClick={previewMode ? (e) => e.preventDefault() : undefined}
                          className="h-10 w-10 rounded-full border border-white/15 bg-white/5 flex items-center justify-center text-sky-200 hover:border-[#F97316] hover:text-white transition-colors"
                        >
                          <Instagram className="w-4 h-4" />
                        </a>
                      )}
                      {facebookHref && (
                        <a
                          href={facebookHref}
                          target={previewMode ? undefined : '_blank'}
                          rel="noopener noreferrer"
                          aria-label="Facebook"
                          onClick={previewMode ? (e) => e.preventDefault() : undefined}
                          className="h-10 w-10 rounded-full border border-white/15 bg-white/5 flex items-center justify-center text-sky-200 hover:border-[#F97316] hover:text-white transition-colors"
                        >
                          <Facebook className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  )}
                  {!data.business.address && !data.business.phone && !instagramHref && !facebookHref && (
                    <p className="text-slate-400">Walk-in friendly · Details coming soon</p>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
              <p>
                © {new Date().getFullYear()} {data.copyrightText}
              </p>
              {onNavigateAdmin && !previewMode && (
                <button
                  type="button"
                  onClick={onNavigateAdmin}
                  className="text-slate-400 hover:text-sky-300 transition-colors cursor-pointer"
                >
                  Manage Site
                </button>
              )}
            </div>
          </div>
        </footer>

        {/* Signature Sips menu board lightbox */}
        <GalleryLightbox
          items={sipLightboxItems}
          selectedIndex={sipZoomIdx}
          onClose={() => setSipZoomIdx(null)}
          onChangeIndex={setSipZoomIdx}
        />

        {/* Floating WhatsApp inquiry button (hidden until owner supplies number) */}
        {whatsappHref && !previewMode && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Message Float-In Cafe on WhatsApp"
            className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#16A34A] px-4 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(22,163,74,0.4)] hover:bg-[#15803D] transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <MessageCircle className="w-5 h-5" />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>
        )}
      </div>
    </MotionConfig>
  );
}
