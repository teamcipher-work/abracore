"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Expand,
  MapPin,
  Sparkles,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  LEADERSHIP_GALLERY,
  LEADERSHIP_GALLERY_CATEGORIES,
  type GalleryCategory,
  type LeadershipGalleryItem,
} from '../data/abracoreContent';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { SplitText } from './motion/SplitText';

const INITIAL_ALL_COUNT = 9;

export function FieldAndKeynoteShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('all');
  const [showAllInGrid, setShowAllInGrid] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useSectionReveal(sectionRef);

  const categoryCounts = useMemo(() => {
    const counts: Record<GalleryCategory, number> = {
      all: LEADERSHIP_GALLERY.length,
      keynotes: 0,
      'global-panels': 0,
      workshops: 0,
      'site-walks': 0,
      'esg-recognition': 0,
    };
    for (const item of LEADERSHIP_GALLERY) {
      counts[item.category] += 1;
    }
    return counts;
  }, []);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'all') return LEADERSHIP_GALLERY;
    return LEADERSHIP_GALLERY.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const visibleItems = useMemo(() => {
    if (activeCategory === 'all' && !showAllInGrid) {
      return filteredItems.slice(0, INITIAL_ALL_COUNT);
    }
    return filteredItems;
  }, [activeCategory, filteredItems, showAllInGrid]);

  const activeLightboxItem: LeadershipGalleryItem | null =
    lightboxIndex !== null && filteredItems[lightboxIndex]
      ? filteredItems[lightboxIndex]
      : null;

  const handleCloseLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const handlePrev = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null) return null;
      return (prev - 1 + filteredItems.length) % filteredItems.length;
    });
  }, [filteredItems.length]);

  const handleNext = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null) return null;
      return (prev + 1) % filteredItems.length;
    });
  }, [filteredItems.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleCloseLightbox();
      else if (e.key === 'ArrowLeft') handlePrev();
      else if (e.key === 'ArrowRight') handleNext();
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, handleCloseLightbox, handlePrev, handleNext]);

  return (
    <section
      ref={sectionRef}
      id="field-showcase"
      className="section-py relative z-10 scroll-mt-16 border-t border-[#E5E2DC] bg-[#F4F1EA] text-[#181A1F]"
    >
      <div className="container-fluid">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0F233C]">
              <Camera className="h-4 w-4 text-[#C89D3C]" aria-hidden="true" />
              <span>Authentic Leadership Archive • 26 Real Field &amp; Stage Moments</span>
            </div>

            <SplitText
              text="Leadership in Action: Keynotes, Audits & Field Assurance"
              as="h2"
              splitBy="words"
              className="fluid-h2 mt-2 font-display font-bold text-[#181A1F]"
            />
            <div className="reveal-rule mt-3.5 h-[2px] w-14 bg-[#C89D3C]" />

            <p className="reveal-item prose-measure mt-4 text-sm leading-relaxed text-[#3A3F4B] sm:text-base">
              Real-world engagements across IndianOil, BPCL, HPCL, OISD, and international energy
              forums — reflecting nearly four decades of hands-on petroleum safety leadership,
              auditor capacity building, and frontline culture transformation.
            </p>
          </div>

          <div className="reveal-item flex items-center gap-3 rounded-sm border border-[#0F233C]/15 bg-white px-4 py-3 shadow-sm">
            <Sparkles className="h-4 w-4 shrink-0 text-[#C89D3C]" aria-hidden="true" />
            <div className="text-xs leading-snug text-[#3A3F4B]">
              <span className="block font-semibold text-[#0F233C]">
                Click any photograph to inspect
              </span>
              <span>Full-resolution 2× archive with event context</span>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter leadership photographs by category"
          className="reveal-item mt-8 flex flex-wrap items-center gap-2"
        >
          {LEADERSHIP_GALLERY_CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setActiveCategory(cat.id);
                  setLightboxIndex(null);
                }}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-sm border px-3.5 py-2 text-xs font-semibold transition-colors duration-200 sm:text-sm ${
                  isSelected
                    ? 'border-[#0F233C] bg-[#0F233C] text-[#FAF8F5] shadow-sm'
                    : 'border-[#E5E2DC] bg-white text-[#3A3F4B] hover:border-[#C89D3C] hover:text-[#0F233C]'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                    isSelected
                      ? 'bg-[#E5A93B] text-[#0A192F]'
                      : 'bg-[#F4F1EA] text-[#3A3F4B]'
                  }`}
                >
                  {categoryCounts[cat.id]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Editorial Bento Grid */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {visibleItems.map((item, idx) => {
            const isSpotlight = item.featured && activeCategory === 'all' && idx === 0;
            return (
              <motion.button
                key={item.id}
                type="button"
                layout
                whileHover={{ y: -3 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                onClick={() => setLightboxIndex(idx)}
                className={`group relative cursor-pointer overflow-hidden rounded-sm border border-[#0F233C]/12 bg-[#0A192F] text-left shadow-sm transition-shadow duration-300 hover:border-[#C89D3C]/60 hover:shadow-[0_20px_48px_-20px_rgba(10,25,47,0.45)] ${
                  isSpotlight
                    ? 'sm:col-span-2 lg:col-span-2 lg:row-span-2'
                    : ''
                }`}
              >
                <div
                  className={`relative w-full overflow-hidden bg-[#0F233C] ${
                    isSpotlight
                      ? 'aspect-[16/10] lg:h-full lg:min-h-[420px]'
                      : 'aspect-[3/2]'
                  }`}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    style={{ objectPosition: item.objectPosition ?? 'center 25%' }}
                    className="img-vibrant h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />

                  {/* Gradient Overlay */}
                  <div
                    className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                    style={{
                      background: isSpotlight
                        ? 'linear-gradient(to top, rgba(10, 25, 47, 0.92) 0%, rgba(10, 25, 47, 0.35) 45%, rgba(10, 25, 47, 0.1) 100%)'
                        : 'linear-gradient(to top, rgba(10, 25, 47, 0.90) 0%, rgba(10, 25, 47, 0.25) 50%, rgba(10, 25, 47, 0.08) 100%)',
                    }}
                  />

                  {/* Top Badges */}
                  <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2 sm:inset-x-4 sm:top-4">
                    <span className="rounded-sm border border-[#E5A93B]/45 bg-[#0A192F]/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F5C451] backdrop-blur-md">
                      {item.orgBadge}
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex h-7 w-7 items-center justify-center rounded-sm border border-white/20 bg-[#0A192F]/75 text-[#FAF8F5] opacity-80 backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100"
                    >
                      <Expand className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  {/* Bottom Editorial Caption */}
                  <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 lg:p-5">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#D1D9E6]">
                      <MapPin className="h-3 w-3 shrink-0 text-[#E5A93B]" aria-hidden="true" />
                      <span className="truncate">{item.location}</span>
                    </div>
                    <h3
                      className={`mt-1 font-display font-bold leading-snug text-[#FAF8F5] ${
                        isSpotlight ? 'text-lg sm:text-xl lg:text-2xl' : 'text-sm sm:text-base'
                      }`}
                    >
                      {item.title}
                    </h3>
                    {isSpotlight && (
                      <p className="mt-1.5 line-clamp-2 max-w-xl text-xs leading-relaxed text-[#D1D9E6] sm:text-sm">
                        {item.caption}
                      </p>
                    )}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Expand / Collapse All 26 Button */}
        {activeCategory === 'all' && filteredItems.length > INITIAL_ALL_COUNT && (
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAllInGrid((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-2.5 rounded-sm border border-[#0F233C] bg-white px-6 py-3 text-xs font-bold uppercase tracking-[0.1em] text-[#0F233C] shadow-sm transition-colors duration-200 hover:bg-[#0F233C] hover:text-[#FAF8F5] sm:text-sm"
            >
              <span>
                {showAllInGrid
                  ? 'Show Featured Highlights'
                  : `View All ${filteredItems.length} Real Field & Keynote Photographs`}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Fullscreen High-Resolution Lightbox */}
      <AnimatePresence>
        {activeLightboxItem && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label={activeLightboxItem.title}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#060E1A]/92 p-3 backdrop-blur-md sm:p-6"
            onClick={handleCloseLightbox}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-sm border border-white/15 bg-[#0A192F] text-[#FAF8F5] shadow-2xl"
            >
              {/* Top Bar */}
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6">
                <div className="flex items-center gap-3">
                  <span className="rounded-sm border border-[#E5A93B]/45 bg-[#E5A93B]/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#F5C451]">
                    {activeLightboxItem.orgBadge}
                  </span>
                  <span className="text-xs font-semibold tabular-nums text-[#D1D9E6]">
                    {lightboxIndex + 1} / {filteredItems.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCloseLightbox}
                  aria-label="Close photograph viewer"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm border border-white/15 text-[#D1D9E6] transition-colors duration-200 hover:border-[#E5A93B] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Image Stage */}
              <div className="relative flex min-h-0 flex-1 items-center justify-center bg-[#060E1A] p-2 sm:p-4">
                <img
                  src={activeLightboxItem.image}
                  alt={activeLightboxItem.title}
                  className="max-h-[62vh] w-auto max-w-full rounded-sm object-contain"
                />

                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous photograph"
                  className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#0A192F]/85 text-white backdrop-blur-md transition-colors duration-200 hover:border-[#E5A93B] hover:bg-[#0F233C] sm:left-5"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next photograph"
                  className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#0A192F]/85 text-white backdrop-blur-md transition-colors duration-200 hover:border-[#E5A93B] hover:bg-[#0F233C] sm:right-5"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              {/* Caption Footer */}
              <div className="border-t border-white/10 bg-[#0A192F] px-4 py-4 sm:px-6">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#F5C451]">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="font-semibold">{activeLightboxItem.location}</span>
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-white sm:text-xl">
                  {activeLightboxItem.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#D1D9E6] sm:text-sm">
                  {activeLightboxItem.caption}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
