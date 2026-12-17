"use client";

import { useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { type PartnershipCorridor } from '../data/abracoreContent';
import { prefersReducedMotion } from '../utils/motion';

interface GlobalCorridorMapProps {
  corridors: PartnershipCorridor[];
  activeCorridorId: string;
  onSelectCorridor: (id: string) => void;
  backdropImage: string;
  backdropAlt: string;
}

const INDIA_HUB = { x: 642, y: 214 };

const LAND_BOXES: Array<[number, number, number, number]> = [
  [110, 90, 275, 165],
  [145, 165, 255, 215],
  [185, 215, 235, 245],
  [250, 250, 325, 315],
  [265, 315, 305, 385],
  [445, 85, 535, 148],
  [455, 148, 520, 165],
  [448, 175, 545, 245],
  [475, 245, 540, 330],
  [538, 158, 610, 215],
  [550, 98, 725, 160],
  [615, 175, 675, 245],
  [685, 130, 810, 215],
  [705, 215, 785, 265],
  [745, 295, 845, 358],
];

export function GlobalCorridorMap({
  corridors,
  activeCorridorId,
  onSelectCorridor,
  backdropImage,
  backdropAlt,
}: GlobalCorridorMapProps) {
  const reducedMotion = prefersReducedMotion();

  const dotMatrix = useMemo(() => {
    const pts: Array<{ x: number; y: number }> = [];
    const step = 14;
    for (let x = 80; x <= 880; x += step) {
      for (let y = 70; y <= 395; y += step) {
        const inside = LAND_BOXES.some(
          ([x1, y1, x2, y2]) => x >= x1 && x <= x2 && y >= y1 && y <= y2
        );
        if (inside) {
          pts.push({ x, y });
        }
      }
    }
    return pts;
  }, []);

  const activeCorridor =
    corridors.find((c) => c.id === activeCorridorId) ?? corridors[0];

  const handleHoverSelect = (id: string) => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      onSelectCorridor(id);
    }
  };

  return (
    <div className="overflow-hidden rounded-sm border border-white/15 bg-white/[0.05] shadow-[0_24px_60px_-24px_rgba(6,182,212,0.22)] backdrop-blur-md">
      {/* Mobile Readable Hub Quick-Switch Strip (replaces tiny SVG labels on narrow phones) */}
      <div className="flex flex-wrap gap-1.5 border-b border-white/10 bg-[#0A192F]/90 p-3 sm:hidden">
        {corridors.map((c) => {
          const isSelected = c.id === activeCorridorId;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelectCorridor(c.id)}
              aria-pressed={isSelected}
              className={`min-h-[40px] flex-1 basis-[45%] cursor-pointer rounded-sm border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                isSelected
                  ? 'border-[#F5C451] bg-[#173152] text-[#FAF8F5]'
                  : 'border-white/15 bg-white/[0.04] text-[#D1D9E6]'
              }`}
            >
              {c.region}
            </button>
          );
        })}
      </div>

      <div className="relative overflow-hidden bg-[#0A192F] p-3 sm:p-6">
        <img
          src={backdropImage}
          alt={backdropAlt}
          width={1280}
          height={720}
          loading="lazy"
          className="img-vibrant pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-35"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(10, 25, 47, 0.78) 0%, rgba(15, 35, 60, 0.62) 50%, rgba(10, 25, 47, 0.88) 100%)',
          }}
        />
        <svg
          viewBox="0 0 960 430"
          className="relative z-10 h-auto w-full select-none"
          role="img"
          aria-label="Global Technology Corridors vector map linking Europe, North America, East Asia, and the Middle East into India"
        >
          <defs>
            <linearGradient id="corridor-arc-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#F5C451" />
            </linearGradient>
          </defs>

          {[120, 215, 310].map((y) => (
            <line
              key={y}
              x1="40"
              y1={y}
              x2="920"
              y2={y}
              stroke="#1E3B61"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
          ))}

          {dotMatrix.map((pt) => (
            <circle
              key={`${pt.x}-${pt.y}`}
              cx={pt.x}
              cy={pt.y}
              r="2.1"
              fill="#335C8E"
            />
          ))}

          {corridors.map((corridor, idx) => {
            const isSelected = corridor.id === activeCorridorId;
            const midX = (corridor.coords.x + INDIA_HUB.x) / 2;
            const dist = Math.hypot(
              INDIA_HUB.x - corridor.coords.x,
              INDIA_HUB.y - corridor.coords.y
            );
            const midY =
              Math.min(corridor.coords.y, INDIA_HUB.y) - Math.max(36, dist * 0.24);
            const d = `M ${corridor.coords.x} ${corridor.coords.y} Q ${midX} ${midY} ${INDIA_HUB.x} ${INDIA_HUB.y}`;

            return (
              <g key={corridor.id}>
                <path
                  d={d}
                  fill="none"
                  stroke={isSelected ? 'url(#corridor-arc-grad)' : '#38BDF8'}
                  strokeWidth={isSelected ? 2.6 : 1.3}
                  strokeOpacity={isSelected ? 0.95 : 0.32}
                />
                {isSelected && (
                  <path
                    d={d}
                    fill="none"
                    stroke="#FAF8F5"
                    strokeWidth="2"
                    className={reducedMotion ? undefined : 'svg-signal-flow'}
                  />
                )}
                {!reducedMotion && (
                  <circle
                    r={isSelected ? 4 : 2.5}
                    fill={isSelected ? '#F5C451' : '#38BDF8'}
                    fillOpacity={isSelected ? 1 : 0.7}
                  >
                    <animateMotion
                      dur={`${2.6 + idx * 0.35}s`}
                      repeatCount="indefinite"
                      path={d}
                    />
                  </circle>
                )}
              </g>
            );
          })}

          {/* India Primary Hub Marker */}
          <g>
            <circle
              cx={INDIA_HUB.x}
              cy={INDIA_HUB.y}
              r="14"
              fill="#F5C451"
              fillOpacity="0.28"
              className={reducedMotion ? undefined : 'svg-pulse-ring'}
            />
            <circle
              cx={INDIA_HUB.x}
              cy={INDIA_HUB.y}
              r="6.5"
              fill="#F5C451"
              stroke="#FAF8F5"
              strokeWidth="1.5"
            />
            <text
              x={INDIA_HUB.x}
              y={INDIA_HUB.y + 25}
              textAnchor="middle"
              fill="#FAF8F5"
              fontSize="12"
              fontWeight="600"
            >
              India Industrial Corridors
            </text>
          </g>

          {/* Keyboard & Touch Accessible Hub Pins */}
          {corridors.map((corridor) => {
            const isSelected = corridor.id === activeCorridorId;
            return (
              <g
                key={corridor.id}
                role="button"
                tabIndex={0}
                aria-label={`Select ${corridor.region} corridor (${corridor.hubCity})`}
                aria-pressed={isSelected}
                className="cursor-pointer focus:outline-none"
                onClick={() => onSelectCorridor(corridor.id)}
                onMouseEnter={() => handleHoverSelect(corridor.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectCorridor(corridor.id);
                  }
                }}
              >
                {/* Invisible 44px-equivalent touch hit target */}
                <circle cx={corridor.coords.x} cy={corridor.coords.y} r="24" fill="transparent" />
                <circle
                  cx={corridor.coords.x}
                  cy={corridor.coords.y}
                  r={isSelected ? 14 : 9}
                  fill={isSelected ? '#06B6D4' : '#38BDF8'}
                  fillOpacity={isSelected ? 0.32 : 0.14}
                  className={isSelected && !reducedMotion ? 'svg-pulse-ring' : undefined}
                />
                <circle
                  cx={corridor.coords.x}
                  cy={corridor.coords.y}
                  r={isSelected ? 6 : 4.5}
                  fill={isSelected ? '#06B6D4' : '#FAF8F5'}
                  stroke="#0A192F"
                  strokeWidth="1.5"
                />
                <text
                  x={corridor.coords.x}
                  y={corridor.coords.y - 14}
                  textAnchor="middle"
                  fill={isSelected ? '#FAF8F5' : '#D1D9E6'}
                  fontSize="12"
                  fontWeight={isSelected ? '600' : '500'}
                >
                  {corridor.region}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Active Hub Transfer Detail Strip */}
      <div className="border-t border-white/15 bg-[#0A192F]/90 px-4 py-4 backdrop-blur-md sm:px-6 sm:py-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCorridor.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-display text-base font-semibold text-[#FAF8F5]">
                {activeCorridor.region} ({activeCorridor.hubCity})
              </div>
              <span className="rounded-full border border-[#06B6D4]/35 bg-[#06B6D4]/15 px-2.5 py-0.5 text-xs font-medium text-[#38BDF8]">
                {activeCorridor.focus}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#D1D9E6]">
              {activeCorridor.transferDetail}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
