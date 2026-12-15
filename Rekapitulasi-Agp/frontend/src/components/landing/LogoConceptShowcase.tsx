'use client';

import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface ConceptPart {
  id: 'kujang' | 'monogram' | 'maung' | 'romawi';
  title: string;
  description: string;
}

const CONCEPT_PARTS: Record<ConceptPart['id'], ConceptPart> = {
  kujang: {
    id: 'kujang',
    title: 'Kujang',
    description:
      'Pusaka Ambalan Pramuka SMKN 1 Soreang selaku tuan rumah sekaligus identitas Jawa Barat sebagai wilayah perlombaan.',
  },
  monogram: {
    id: 'monogram',
    title: 'Monogram "AGP"',
    description:
      'Tiga huruf yang saling bertautan dengan banyaknya lekukan dinamis, melambangkan beragamnya mata lomba yang menjadi ruang bagi setiap pangkalan untuk mengasah berbagai keterampilan.',
  },
  maung: {
    id: 'maung',
    title: 'Maung',
    description:
      'Representasi generasi Pramuka yang berani tampil, percaya diri, dan siap menunjukkan kualitas dirinya di panggung perlombaan.',
  },
  romawi: {
    id: 'romawi',
    title: 'Angka Romawi "IV"',
    description:
      'Penanda penyelenggaraan ke-4 di bagian dasar sebagai pijakan, melambangkan konsistensi ajang ini dari edisi pertama hingga ke-4.',
  },
};

export function LogoConceptShowcase() {
  const [activePart, setActivePart] = useState<ConceptPart['id'] | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const togglePart = (id: ConceptPart['id']) => {
    setActivePart((prev) => (prev === id ? null : id));
  };

  const isHighlighted = (id: ConceptPart['id']) => activePart === null || activePart === id;
  const isFocused = (id: ConceptPart['id']) => activePart === id;

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.14, ease: 'easeOut' }}
      className="relative py-2"
    >
      {/* Subtle Architectural Header */}
      <div className="flex items-baseline justify-between gap-3 pb-4 mb-5 border-b border-white/15">
        <h3 className="text-base font-bold text-[#E89B00]">Logo Concept</h3>
        <span className="text-xs text-[#C8D6EA]">Filosofi Lambang Resmi AGP IV 2027</span>
      </div>

      {/* Desktop & Tablet Anatomical Diagram (Open on Deep Navy, faithful to Brand Guideline Page 5) */}
      <div className="hidden sm:flex flex-col items-center select-none">
        {/* TOP: Kujang */}
        <button
          type="button"
          onMouseEnter={() => setActivePart('kujang')}
          onMouseLeave={() => setActivePart(null)}
          onClick={() => togglePart('kujang')}
          className={`max-w-[310px] text-center transition-opacity duration-200 cursor-pointer ${
            isHighlighted('kujang') ? 'opacity-100' : 'opacity-40'
          }`}
        >
          <div className="text-sm font-bold text-[#E89B00]">{CONCEPT_PARTS.kujang.title}</div>
          <p className="text-[11px] text-[#DCE6F5] leading-relaxed mt-0.5">
            {CONCEPT_PARTS.kujang.description}
          </p>
        </button>

        {/* Top L-Connector Line to Kujang Blade */}
        <svg viewBox="0 0 220 28" className="w-48 h-7 overflow-visible shrink-0" aria-hidden="true">
          <motion.path
            d="M 68 2 L 68 16 L 106 16 L 106 27"
            fill="none"
            stroke={isFocused('kujang') ? '#E89B00' : '#FFFFFF'}
            strokeOpacity={isHighlighted('kujang') ? 0.9 : 0.25}
            strokeWidth={isFocused('kujang') ? 2 : 1.4}
            initial={shouldReduceMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.45, delay: 0.25, ease: 'easeOut' }}
          />
        </svg>

        {/* MIDDLE ROW: Monogram "AGP" | White Silhouette Emblem + Side Brackets | Maung */}
        <div className="w-full grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          {/* Left Description: Monogram "AGP" */}
          <button
            type="button"
            onMouseEnter={() => setActivePart('monogram')}
            onMouseLeave={() => setActivePart(null)}
            onClick={() => togglePart('monogram')}
            className={`text-right pr-1 transition-opacity duration-200 cursor-pointer ${
              isHighlighted('monogram') ? 'opacity-100' : 'opacity-40'
            }`}
          >
            <div className="text-sm font-bold text-[#E89B00]">{CONCEPT_PARTS.monogram.title}</div>
            <p className="text-[11px] text-[#DCE6F5] leading-relaxed mt-1">
              {CONCEPT_PARTS.monogram.description}
            </p>
          </button>

          {/* Center Emblem + Architectural Callout Brackets */}
          <div className="relative flex items-center justify-center px-3 py-1">
            <svg viewBox="0 0 26 164" className="w-6 h-40 shrink-0 overflow-visible" aria-hidden="true">
              <motion.path
                d="M 24 14 L 8 14 L 8 150 L 24 150 M 8 84 L 0 84"
                fill="none"
                stroke={isFocused('monogram') ? '#E89B00' : '#FFFFFF'}
                strokeOpacity={isHighlighted('monogram') ? 0.9 : 0.25}
                strokeWidth={isFocused('monogram') ? 2 : 1.4}
                initial={shouldReduceMotion ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.45, delay: 0.3, ease: 'easeOut' }}
              />
            </svg>

            <motion.img
              src="/images/agp-iv-2027-mark-white.png"
              alt="Siluet Konsep Lambang AGP IV 2027: Kujang, Monogram AGP, Maung, dan Angka Romawi IV"
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, delay: 0.18, ease: 'easeOut' }}
              className="w-40 xl:w-44 h-auto object-contain transition-transform duration-300 hover:scale-[1.03]"
            />

            <svg viewBox="0 0 26 164" className="w-6 h-40 shrink-0 overflow-visible" aria-hidden="true">
              <motion.path
                d="M 2 22 L 18 22 L 18 142 L 2 142 M 18 82 L 26 82"
                fill="none"
                stroke={isFocused('maung') ? '#E89B00' : '#FFFFFF'}
                strokeOpacity={isHighlighted('maung') ? 0.9 : 0.25}
                strokeWidth={isFocused('maung') ? 2 : 1.4}
                initial={shouldReduceMotion ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.45, delay: 0.3, ease: 'easeOut' }}
              />
            </svg>
          </div>

          {/* Right Description: Maung */}
          <button
            type="button"
            onMouseEnter={() => setActivePart('maung')}
            onMouseLeave={() => setActivePart(null)}
            onClick={() => togglePart('maung')}
            className={`text-left pl-1 transition-opacity duration-200 cursor-pointer ${
              isHighlighted('maung') ? 'opacity-100' : 'opacity-40'
            }`}
          >
            <div className="text-sm font-bold text-[#E89B00]">{CONCEPT_PARTS.maung.title}</div>
            <p className="text-[11px] text-[#DCE6F5] leading-relaxed mt-1">
              {CONCEPT_PARTS.maung.description}
            </p>
          </button>
        </div>

        {/* Bottom Bracket for Angka Romawi "IV" */}
        <svg viewBox="0 0 120 26" className="w-28 h-6 overflow-visible shrink-0" aria-hidden="true">
          <motion.path
            d="M 28 2 L 28 14 L 92 14 L 92 2 M 60 14 L 60 24"
            fill="none"
            stroke={isFocused('romawi') ? '#E89B00' : '#FFFFFF'}
            strokeOpacity={isHighlighted('romawi') ? 0.9 : 0.25}
            strokeWidth={isFocused('romawi') ? 2 : 1.4}
            initial={shouldReduceMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.45, delay: 0.35, ease: 'easeOut' }}
          />
        </svg>

        {/* BOTTOM: Angka Romawi "IV" */}
        <button
          type="button"
          onMouseEnter={() => setActivePart('romawi')}
          onMouseLeave={() => setActivePart(null)}
          onClick={() => togglePart('romawi')}
          className={`max-w-[330px] text-center transition-opacity duration-200 cursor-pointer ${
            isHighlighted('romawi') ? 'opacity-100' : 'opacity-40'
          }`}
        >
          <div className="text-sm font-bold text-[#E89B00]">{CONCEPT_PARTS.romawi.title}</div>
          <p className="text-[11px] text-[#DCE6F5] leading-relaxed mt-0.5">
            {CONCEPT_PARTS.romawi.description}
          </p>
        </button>
      </div>

      {/* Mobile Layout (< 640px): Clean Emblem + Hairline-Separated Descriptions */}
      <div className="sm:hidden space-y-5">
        <div className="py-4 flex items-center justify-center">
          <img
            src="/images/agp-iv-2027-mark-white.png"
            alt="Siluet Konsep Lambang AGP IV 2027"
            className="w-40 h-auto object-contain"
          />
        </div>

        <div className="divide-y divide-white/15 border-t border-b border-white/15">
          {(['kujang', 'monogram', 'maung', 'romawi'] as const).map((key) => {
            const part = CONCEPT_PARTS[key];
            const selected = activePart === key;
            return (
              <button
                key={part.id}
                type="button"
                onClick={() => togglePart(key)}
                className={`w-full text-left py-3 px-1 transition-colors cursor-pointer active:scale-[0.99] ${
                  selected ? 'bg-white/5' : ''
                }`}
              >
                <div className="text-sm font-bold text-[#E89B00]">{part.title}</div>
                <p className="text-xs text-[#DCE6F5] leading-relaxed mt-1">{part.description}</p>
              </button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
