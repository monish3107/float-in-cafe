import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import type { MenuCategory, MenuItem } from '../data/siteTypes.ts';
import {
  MenuCardPlaceholder,
  SpiceIndicator,
  VegIndicator,
  WaveMarkIcon,
} from './PoolIcons.tsx';
import { SurfacingHeading } from './AquaticEffects.tsx';
import { MediaImage } from './MediaImage.tsx';

function formatPrice(value: number): string {
  return `₹${value.toLocaleString('en-IN')}`;
}

export function HighlightsSection({
  heading,
  intro,
  items,
  categories,
  onSelectCategory,
}: {
  heading: string;
  intro: string;
  items: MenuItem[];
  categories: MenuCategory[];
  onSelectCategory: (categoryId: string) => void;
}) {
  const featuredItems = useMemo(() => items.filter((i) => i.featured).slice(0, 6), [items]);
  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);

  if (featuredItems.length === 0) return null;

  return (
    <section
      id="highlights"
      className="relative py-20 sm:py-28 bg-[#0A1E3F] pool-tiles overflow-x-clip"
    >
      <div className="pointer-events-none absolute inset-0 pool-caustics-alt" />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-12">
          <div>
            <p className="inline-flex items-center gap-2 text-sm font-medium text-sky-300/90 mb-2">
              <WaveMarkIcon className="w-5 h-2.5 text-[#F97316]" />
              <span>House Picks</span>
            </p>
            <SurfacingHeading className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
              {heading}
            </SurfacingHeading>
          </div>
          <p className="max-w-md text-sm sm:text-base text-slate-300 leading-relaxed">{intro}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {featuredItems.map((item, idx) => {
            const categoryName = catMap.get(item.categoryId) || 'Menu';
            const isHeroSpan = idx === 0 && featuredItems.length >= 4;
            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.55,
                  delay: Math.min(idx * 0.06, 0.3),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`group flex flex-col overflow-hidden rounded-2xl border border-sky-300/15 bg-[#0E2750]/85 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-orange-400/45 hover:shadow-[0_18px_40px_rgba(2,12,27,0.55)] ${
                  isHeroSpan ? 'sm:col-span-2 lg:col-span-2 lg:flex-row' : ''
                }`}
              >
                <div
                  className={`relative overflow-hidden shrink-0 ${
                    isHeroSpan
                      ? 'aspect-[16/10] lg:aspect-auto lg:w-[48%] lg:min-h-[260px]'
                      : 'aspect-[16/10]'
                  }`}
                >
                  {item.image ? (
                    <MediaImage
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover pool-photo transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <MenuCardPlaceholder
                      categoryName={categoryName}
                      className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06152D]/60 via-transparent to-transparent" />
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-3 text-xs text-sky-200/75 mb-2">
                      <div className="inline-flex items-center gap-2">
                        <VegIndicator isVeg={item.isVeg !== false} />
                        <span>{categoryName}</span>
                      </div>
                      {item.tag && (
                        <span className="font-script text-lg leading-none text-[#FB923C] -rotate-2">
                          {item.tag}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
                      {item.name}
                    </h3>
                    {item.description && (
                      <p className="mt-2 text-sm text-slate-300 leading-relaxed line-clamp-3">
                        {item.description}
                      </p>
                    )}
                    {item.spiceLevel && item.spiceLevel !== 'none' && (
                      <div className="mt-2.5">
                        <SpiceIndicator level={item.spiceLevel} />
                      </div>
                    )}
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-4">
                    <div className="font-display font-bold text-white tabular-nums">
                      {item.sizes && item.sizes.length > 0 ? (
                        <span className="text-base sm:text-lg">
                          From {formatPrice(Math.min(...item.sizes.map((s) => s.price)))}
                        </span>
                      ) : item.price !== undefined ? (
                        <span className="text-lg sm:text-xl">{formatPrice(item.price)}</span>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectCategory(item.categoryId)}
                      className="text-xs font-semibold text-sky-300 hover:text-[#FB923C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      See in menu →
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function MenuSection({
  heading,
  intro,
  categories,
  items,
  activeCategory,
  onChangeCategory,
}: {
  heading: string;
  intro: string;
  categories: MenuCategory[];
  items: MenuItem[];
  activeCategory: string;
  onChangeCategory: (id: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [spicyOnly, setSpicyOnly] = useState(false);

  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (activeCategory !== 'all' && item.categoryId !== activeCategory) return false;
      if (spicyOnly && (!item.spiceLevel || item.spiceLevel === 'none')) return false;
      if (!q) return true;
      const catName = catMap.get(item.categoryId)?.name.toLowerCase() || '';
      return (
        item.name.toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        catName.includes(q)
      );
    });
  }, [items, activeCategory, query, spicyOnly, catMap]);

  const groupedSections = useMemo(() => {
    if (activeCategory !== 'all') {
      const cat = catMap.get(activeCategory);
      if (!cat) return [];
      return [{ category: cat, items: filteredItems }];
    }
    const groups: Array<{ category: MenuCategory; items: MenuItem[] }> = [];
    for (const cat of categories) {
      const catItems = filteredItems.filter((i) => i.categoryId === cat.id);
      if (catItems.length > 0) {
        groups.push({ category: cat, items: catItems });
      }
    }
    return groups;
  }, [activeCategory, categories, filteredItems, catMap]);

  return (
    <section id="menu" className="relative py-20 sm:py-28 bg-[#06152D] overflow-x-clip">
      <div className="pointer-events-none absolute inset-0 pool-caustics opacity-70" />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        {/* Header row */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 text-sm font-medium text-sky-300/90 mb-2">
              <WaveMarkIcon className="w-5 h-2.5 text-[#F97316]" />
              <VegIndicator isVeg className="w-3.5 h-3.5" />
              <span>100% Vegetarian · Prices in INR</span>
            </p>
            <SurfacingHeading className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
              {heading}
            </SurfacingHeading>
            <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">{intro}</p>
          </div>

          {/* Live search + Spicy toggle */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto shrink-0">
            <div className="relative w-full sm:w-72">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-sky-300/70"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search pizza, mojito, fries..."
                aria-label="Search menu items"
                className="w-full rounded-full border border-sky-300/20 bg-[#0E2750]/80 pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/30 transition-colors"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSpicyOnly((v) => !v)}
              aria-pressed={spicyOnly}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                spicyOnly
                  ? 'border-orange-400 bg-[#F97316] text-white'
                  : 'border-sky-300/20 bg-[#0E2750]/80 text-sky-100 hover:border-orange-400/50'
              }`}
            >
              <span>Spicy Picks</span>
            </button>
          </div>
        </div>

        {/* Interactive category filter bar */}
        <div
          role="tablist"
          aria-label="Menu categories"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-10 border-b border-white/10"
        >
          <button
            role="tab"
            type="button"
            aria-selected={activeCategory === 'all'}
            onClick={() => onChangeCategory('all')}
            className={`relative px-4 py-2 text-sm font-medium rounded-full whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeCategory === 'all'
                ? 'text-white'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            {activeCategory === 'all' && (
              <motion.span
                layoutId="menu-category-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-full bg-[#F97316]"
              />
            )}
            <span className="relative z-10">All ({items.length})</span>
          </button>

          {categories.map((cat) => {
            const count = items.filter((i) => i.categoryId === cat.id).length;
            if (count === 0) return null;
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onChangeCategory(cat.id)}
                className={`relative px-4 py-2 text-sm font-medium rounded-full whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active ? 'text-white' : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="menu-category-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#F97316]"
                  />
                )}
                <span className="relative z-10">{cat.name}</span>
              </button>
            );
          })}
        </div>

        {/* Menu category groups */}
        {groupedSections.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#0E2750]/50 p-12 text-center">
            <p className="font-display text-xl font-semibold text-white">No matching dishes found</p>
            <p className="mt-2 text-sm text-slate-300">
              Try clearing your search, disabling the spicy filter, or picking another category.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSpicyOnly(false);
                onChangeCategory('all');
              }}
              className="mt-5 px-5 py-2 rounded-full bg-[#F97316] text-sm font-semibold text-white hover:bg-[#FB923C] transition-colors cursor-pointer"
            >
              Show Full Menu
            </button>
          </div>
        ) : (
          <div className="space-y-14">
            {groupedSections.map(({ category, items: groupItems }) => {
              const isPizzaCat = category.id === 'pizzas';
              const isScoopCat = category.id === 'ice-cream';
              return (
                <div key={category.id}>
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 pb-4 mb-6 border-b border-dashed border-sky-300/25">
                    <div className="flex items-baseline gap-3">
                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                        {category.name}
                      </h3>
                      <span className="text-xs text-sky-300/75 tabular-nums">
                        {groupItems.length} {groupItems.length === 1 ? 'item' : 'items'}
                      </span>
                    </div>
                    {category.subtitle && (
                      <p className="text-sm text-slate-300/90">{category.subtitle}</p>
                    )}
                  </div>

                  {/* Size Legend for Pizzas & Scoops */}
                  {(isPizzaCat || isScoopCat) && (
                    <p className="mb-4 text-xs text-sky-200/80">
                      {isPizzaCat
                        ? 'Prices shown per crust size: Regular (6" / 8") · Large Sharing (10" / 12" available on Farm House).'
                        : 'Prices shown per serving: Single Scoop / Double Scoop.'}
                    </p>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                    {groupItems.map((item) => (
                      <article
                        key={item.id}
                        className="group flex gap-4 rounded-xl border border-sky-300/12 bg-[#0E2750]/65 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300/35 hover:bg-[#102E5E]/80"
                      >
                        <div className="h-20 w-20 sm:h-22 sm:w-22 shrink-0 overflow-hidden rounded-lg">
                          {item.image ? (
                            <MediaImage
                              src={item.image}
                              alt={item.name}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover pool-photo transition-transform duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <MenuCardPlaceholder
                              categoryName={category.name.split(' ')[0]}
                              className="h-full w-full"
                            />
                          )}
                        </div>

                        <div className="flex flex-1 flex-col justify-between min-w-0">
                          <div>
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-start gap-2 min-w-0">
                                <VegIndicator
                                  isVeg={item.isVeg !== false}
                                  className="w-3.5 h-3.5 mt-1"
                                />
                                <h4 className="font-display text-base sm:text-lg font-semibold text-white leading-snug">
                                  {item.name}
                                </h4>
                              </div>
                              {!item.sizes && item.price !== undefined && (
                                <span className="font-display text-base sm:text-lg font-bold text-[#FB923C] tabular-nums shrink-0">
                                  {formatPrice(item.price)}
                                </span>
                              )}
                            </div>
                            {item.description && (
                              <p className="mt-1 pl-5.5 text-xs sm:text-sm text-slate-300/90 leading-relaxed line-clamp-2">
                                {item.description}
                              </p>
                            )}
                          </div>

                          <div className="mt-2.5 pl-5.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
                            {item.sizes && item.sizes.length > 0 ? (
                              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs sm:text-sm tabular-nums">
                                {item.sizes.map((s) => (
                                  <span
                                    key={s.label}
                                    className="inline-flex items-baseline gap-1 text-slate-300 whitespace-nowrap"
                                  >
                                    <span className="text-sky-300 font-medium">{s.label}</span>
                                    <span className="font-bold text-[#FB923C]">
                                      {formatPrice(s.price)}
                                    </span>
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <SpiceIndicator level={item.spiceLevel} />
                            )}

                            <div className="flex items-center gap-3 ml-auto">
                              {item.sizes && item.sizes.length > 0 && (
                                <SpiceIndicator level={item.spiceLevel} />
                              )}
                              {item.tag && (
                                <span className="font-script text-base leading-none text-sky-300">
                                  {item.tag}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
