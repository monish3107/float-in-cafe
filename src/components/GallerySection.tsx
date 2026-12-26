import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryItem } from '../data/siteTypes.ts';
import { WaveMarkIcon } from './PoolIcons.tsx';
import { SurfacingHeading } from './AquaticEffects.tsx';
import { MediaImage } from './MediaImage.tsx';

type GalleryFilter = 'all' | GalleryItem['category'];

const FILTER_LABELS: Array<{ id: GalleryFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'interior', label: 'Interior' },
  { id: 'food', label: 'Food & Drinks' },
  { id: 'exterior', label: 'Exterior' },
  { id: 'menu', label: 'Menu Boards' },
];

export function GallerySection({
  heading,
  intro,
  items,
}: {
  heading: string;
  intro: string;
  items: GalleryItem[];
}) {
  const [activeFilter, setActiveFilter] = useState<GalleryFilter>('all');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{ isDown: boolean; startX: number; scrollLeft: number; moved: boolean }>({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  const filteredItems = useMemo(() => {
    if (activeFilter === 'all') return items;
    return items.filter((it) => it.category === activeFilter);
  }, [items, activeFilter]);

  const availableFilters = useMemo(
    () =>
      FILTER_LABELS.filter(
        (f) => f.id === 'all' || items.some((it) => it.category === f.id),
      ),
    [items],
  );

  useEffect(() => {
    setSelectedIndex(null);
    scrollRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
  }, [activeFilter]);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight')
        setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % filteredItems.length));
      if (e.key === 'ArrowLeft')
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length,
        );
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedIndex, filteredItems.length]);

  if (items.length === 0) return null;

  const scrollByAmount = (dir: -1 | 1) => {
    scrollRef.current?.scrollBy({ left: dir * 420, behavior: 'smooth' });
  };

  return (
    <section
      id="gallery"
      className="relative py-20 sm:py-28 bg-[#0A1E3F] pool-tiles overflow-x-clip"
    >
      <div className="pointer-events-none absolute inset-0 pool-caustics-alt" />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-8">
          <div>
            <p className="inline-flex items-center gap-2 text-sm font-medium text-sky-300/90 mb-2">
              <WaveMarkIcon className="w-5 h-2.5 text-[#F97316]" />
              <span>Real Photos · Drag or Click</span>
            </p>
            <SurfacingHeading className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
              {heading}
            </SurfacingHeading>
            <p className="mt-3 max-w-xl text-sm sm:text-base text-slate-300 leading-relaxed">
              {intro}
            </p>
          </div>

          <div className="hidden md:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollByAmount(-1)}
              aria-label="Scroll gallery left"
              className="h-11 w-11 rounded-full border border-white/20 bg-[#0E2750]/80 flex items-center justify-center text-white hover:border-[#F97316] hover:bg-[#F97316] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount(1)}
              aria-label="Scroll gallery right"
              className="h-11 w-11 rounded-full border border-white/20 bg-[#0E2750]/80 flex items-center justify-center text-white hover:border-[#F97316] hover:bg-[#F97316] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Interactive Gallery Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter gallery photos"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-8"
        >
          {availableFilters.map((f) => {
            const count =
              f.id === 'all' ? items.length : items.filter((it) => it.category === f.id).length;
            const active = activeFilter === f.id;
            return (
              <button
                key={f.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveFilter(f.id)}
                className={`relative px-4 py-2 text-sm font-medium rounded-full whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active ? 'text-white' : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="gallery-filter-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#F97316]"
                  />
                )}
                <span className="relative z-10 tabular-nums">
                  {f.label} ({count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop horizontal drag strip */}
      <div
        ref={scrollRef}
        onPointerDown={(e) => {
          const el = scrollRef.current;
          if (!el) return;
          dragState.current = {
            isDown: true,
            startX: e.pageX - el.offsetLeft,
            scrollLeft: el.scrollLeft,
            moved: false,
          };
        }}
        onPointerMove={(e) => {
          if (!dragState.current.isDown || !scrollRef.current) return;
          const x = e.pageX - scrollRef.current.offsetLeft;
          const walk = x - dragState.current.startX;
          if (Math.abs(walk) > 6) dragState.current.moved = true;
          scrollRef.current.scrollLeft = dragState.current.scrollLeft - walk;
        }}
        onPointerUp={() => {
          dragState.current.isDown = false;
        }}
        onPointerLeave={() => {
          dragState.current.isDown = false;
        }}
        className="hidden md:flex gap-6 overflow-x-auto no-scrollbar px-8 lg:px-[max(2rem,calc((100vw-72rem)/2+2rem))] pb-4 cursor-grab active:cursor-grabbing select-none"
      >
        <AnimatePresence mode="popLayout">
          {filteredItems.map((item, idx) => (
            <motion.button
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              type="button"
              onClick={() => {
                if (!dragState.current.moved) setSelectedIndex(idx);
              }}
              whileHover={{ y: -6 }}
              className="group relative w-[320px] lg:w-[360px] shrink-0 overflow-hidden rounded-2xl border border-sky-300/15 bg-[#06152D] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] cursor-pointer"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden">
                <MediaImage
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className={`h-full w-full ${
                    item.category === 'menu' ? 'object-cover object-top' : 'object-cover pool-photo'
                  } transition-transform duration-700 group-hover:scale-105 ${
                    item.rotate90 ? 'rotate-90 scale-125 group-hover:scale-[1.32]' : ''
                  }`}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06152D]/90 via-[#06152D]/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-xs text-sky-300/90 capitalize mb-1">
                    {item.category === 'menu' ? 'Menu Board' : item.category}
                  </p>
                  <h3 className="font-display text-lg font-bold text-white leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-200/85 line-clamp-2">{item.caption}</p>
                </div>
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>

      {/* Mobile clean grid */}
      <div className="md:hidden mx-auto max-w-6xl px-5 grid grid-cols-2 gap-3.5">
        {filteredItems.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelectedIndex(idx)}
            className="group relative overflow-hidden rounded-xl border border-sky-300/15 bg-[#06152D] text-left cursor-pointer"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden">
              <MediaImage
                src={item.image}
                alt={item.title}
                loading="lazy"
                referrerPolicy="no-referrer"
                className={`h-full w-full ${
                  item.category === 'menu' ? 'object-cover object-top' : 'object-cover pool-photo'
                } ${item.rotate90 ? 'rotate-90 scale-125' : ''}`}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06152D]/90 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3">
                <h3 className="font-display text-sm font-bold text-white leading-tight line-clamp-2">
                  {item.title}
                </h3>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Full-screen Lightbox */}
      <GalleryLightbox
        items={filteredItems}
        selectedIndex={selectedIndex}
        onClose={() => setSelectedIndex(null)}
        onChangeIndex={setSelectedIndex}
      />
    </section>
  );
}

export function GalleryLightbox({
  items,
  selectedIndex,
  onClose,
  onChangeIndex,
}: {
  items: GalleryItem[];
  selectedIndex: number | null;
  onClose: () => void;
  onChangeIndex: (idx: number) => void;
}) {
  const active = selectedIndex !== null ? items[selectedIndex] : null;

  return (
    <AnimatePresence>
      {active && selectedIndex !== null && (
        <motion.div
          key="lightbox"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-[#040D1E]/94 backdrop-blur-lg p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close image viewer"
            className="absolute right-4 top-4 sm:right-6 sm:top-6 h-11 w-11 rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#F97316] flex items-center justify-center transition-colors cursor-pointer z-10"
          >
            <X className="w-5 h-5" />
          </button>

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeIndex((selectedIndex - 1 + items.length) % items.length);
                }}
                aria-label="Previous photo"
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#F97316] flex items-center justify-center transition-colors cursor-pointer z-10"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeIndex((selectedIndex + 1) % items.length);
                }}
                aria-label="Next photo"
                className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#F97316] flex items-center justify-center transition-colors cursor-pointer z-10"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <motion.div
            key={active.id}
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex flex-col items-center max-w-4xl w-full max-h-[90vh]"
          >
            <div className="relative flex items-center justify-center max-h-[72vh] w-full overflow-hidden rounded-2xl border border-white/15 bg-[#06152D]">
              <MediaImage
                src={active.image}
                alt={active.title}
                referrerPolicy="no-referrer"
                className={`max-h-[72vh] w-auto object-contain ${active.rotate90 ? 'rotate-90' : ''}`}
              />
            </div>
            <div className="mt-4 text-center px-2">
              <p className="font-display text-lg font-bold text-white">{active.title}</p>
              {active.caption && (
                <p className="mt-1 text-sm text-slate-300 max-w-xl">{active.caption}</p>
              )}
              <p className="mt-1.5 text-xs text-sky-300/75 tabular-nums">
                {selectedIndex + 1} / {items.length}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
