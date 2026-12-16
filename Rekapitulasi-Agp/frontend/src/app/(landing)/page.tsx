'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  motion,
  AnimatePresence,
  useInView,
  useScroll,
  useReducedMotion,
} from 'framer-motion';
import { Download, ChevronDown, Phone, MapPin, ArrowUpRight } from 'lucide-react';
import {
  JUKLAK_PDF_URL,
  JUKLAK_DOWNLOAD_NAME,
  PORTAL_CARDS,
  COMPETITION_PERIODS,
  TIMELINE_DATA,
  FAQ_DATA,
  CONTACT_PERSONS,
} from '@/data/landingData';
import { LogoConceptShowcase } from '@/components/landing/LogoConceptShowcase';

/**
 * Sweeping Tri-Color Ribbon SVG inspired directly by Brand Guidelines AGP IV 2027
 * (Stage Backdrop page 12 & Juklak Cover page 14: Crimson Red, Golden Amber, Forest Green)
 */
function TriColorCornerRibbon({ position = 'top-right' }: { position?: 'top-right' | 'bottom-left' }) {
  const isBottomLeft = position === 'bottom-left';
  return (
    <svg
      viewBox="0 0 420 260"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none absolute h-auto ${
        isBottomLeft
          ? 'bottom-0 left-0 rotate-180 w-[150px] sm:w-[190px]'
          : 'top-0 right-0 w-[260px] sm:w-[380px]'
      }`}
    >
      <path d="M120 0 C225 46, 322 128, 420 228 L420 178 C332 95, 250 32, 168 0 Z" fill="#09540C" opacity="0.88" />
      <path d="M188 0 C276 38, 352 104, 420 176 L420 132 C358 72, 294 24, 228 0 Z" fill="#D61A13" opacity="0.92" />
      <path d="M250 0 C318 30, 374 78, 420 130 L420 92 C380 52, 334 18, 286 0 Z" fill="#E89B00" opacity="0.95" />
    </svg>
  );
}

function CountUpMetric({
  target,
  prefix = '',
  suffix = '',
  formatIndonesian = false,
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  formatIndonesian?: boolean;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const shouldReduceMotion = useReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion) {
      setValue(target);
      return;
    }
    if (!isInView) return;

    let rafId = 0;
    const duration = 650;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, shouldReduceMotion, target]);

  const formatted = formatIndonesian ? value.toLocaleString('id-ID') : String(value);

  return (
    <span ref={ref}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const shouldReduceMotion = useReducedMotion();
  const timelineRef = useRef<HTMLOListElement | null>(null);
  const { scrollYProgress: timelineProgress } = useScroll({
    target: timelineRef,
    offset: ['start 82%', 'end 68%'],
  });

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const periodeI = COMPETITION_PERIODS[0];
  const periodeII = COMPETITION_PERIODS[1];
  const periodeIII = COMPETITION_PERIODS[2];

  return (
    <div className="min-h-screen bg-[#0B1930] text-white font-sans selection:bg-[#E89B00] selection:text-[#0B1930] overflow-x-clip">
      {/* Skip to Main Content */}
      <a href="#utama" className="skip-to-content">
        Lewati ke konten utama
      </a>

      {/* =====================================================================
          1. HEADER NAVIGASI (SOLID DEEP NAVY, BERSIH TANPA GLASSMORPHISM)
         ===================================================================== */}
      <header className="sticky top-0 z-50 bg-[#0B1930] border-b border-[#1E3A63]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-2.5 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => scrollToSection('home')}
            className="flex items-center gap-3 cursor-pointer shrink-0"
            aria-label="Kembali ke atas halaman AGP IV 2027"
          >
            <img
              src="/images/agp-iv-2027-logo.png"
              alt="Logo Resmi Aktivitas Gerakan Pramuka IV 2027"
              className="h-14 sm:h-16 w-auto object-contain shrink-0"
            />
          </button>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#C8D6EA]">
            <button
              type="button"
              onClick={() => scrollToSection('layanan')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Layanan Arena
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('periode')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Tiga Periode
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('agenda')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Jadwal &amp; Agenda
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('faq')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Narahubung &amp; FAQ
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={JUKLAK_PDF_URL}
              download={JUKLAK_DOWNLOAD_NAME}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#2B4C7E] text-sm font-semibold text-white hover:border-[#E89B00] hover:text-[#E89B00] transition-all active:scale-[0.97] whitespace-nowrap"
            >
              <Download className="w-4 h-4 text-[#E89B00]" />
              <span>Unduh Juklak</span>
            </a>
            <Link
              href="/login"
              className="inline-flex items-center px-4 py-2 rounded-lg bg-[#E89B00] text-[#0B1930] text-sm font-bold hover:bg-[#F5AE18] transition-all active:scale-[0.97] whitespace-nowrap"
            >
              Masuk Panitia
            </Link>
          </div>
        </div>
      </header>

      <main id="utama">
        {/* =====================================================================
            2. HERO SECTION (DEEP NAVY + MAUNG WATERMARK + TRI-COLOR RIBBON)
           ===================================================================== */}
        <section id="home" className="relative bg-[#0B1930] overflow-hidden">
          <TriColorCornerRibbon position="top-right" />

          {/* Oversized Subtle Maung & Kujang Watermark (Inspired by Jersey Page 13 & Juklak Cover Page 14) */}
          <img
            src="/images/agp-iv-2027-mark-white.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none absolute -left-24 -bottom-24 w-[480px] sm:w-[600px] h-auto opacity-[0.045]"
          />

          <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-8 pt-12 pb-16 sm:pt-16 sm:pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Column: Championship Headline & Primary Actions */}
              <div className="lg:col-span-6 space-y-6">
                <motion.p
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  className="text-sm font-semibold text-[#E89B00]"
                >
                  03 &amp; 04 April 2027 &middot; SMK Negeri 1 Soreang, Kab. Bandung
                </motion.p>

                <motion.h1
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.06, ease: 'easeOut' }}
                  className="text-3xl sm:text-5xl lg:text-[50px] font-extrabold tracking-tight text-white leading-[1.12]"
                >
                  Lomba Aktivitas Gerakan Pramuka Ke-IV
                </motion.h1>

                <motion.p
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.12, ease: 'easeOut' }}
                  className="text-[15px] sm:text-base text-[#D3DFEE] leading-relaxed max-w-xl"
                >
                  Diselenggarakan oleh Sangga Kerja Ambalan{' '}
                  <strong className="text-white font-semibold">
                    Ki Hajar Dewantara &amp; R.A. Kartini (04.105–04.106)
                  </strong>{' '}
                  dalam rangka Hari Jadi ke-16. Terbuka bagi Penggalang SD/MI, SMP/MTs, dan
                  Penegak SMA/SMK/MA se-Jawa Barat Open untuk memperebutkan{' '}
                  <strong className="text-white font-semibold">329 piala kejuaraan</strong>.
                </motion.p>

                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.18, ease: 'easeOut' }}
                  className="flex flex-wrap items-center gap-3 pt-2"
                >
                  <a
                    href={JUKLAK_PDF_URL}
                    download={JUKLAK_DOWNLOAD_NAME}
                    className="inline-flex items-center gap-2.5 px-6 py-3 rounded-lg bg-[#E89B00] text-[#0B1930] text-sm font-bold hover:bg-[#F5AE18] transition-all active:scale-[0.97]"
                  >
                    <Download className="w-4 h-4" />
                    <span>Unduh Juklak Resmi (PDF)</span>
                  </a>

                  <Link
                    href="/schedule"
                    className="inline-flex items-center px-5 py-3 rounded-lg border border-white/25 text-sm font-semibold text-white hover:border-[#E89B00] hover:text-[#E89B00] transition-all active:scale-[0.97]"
                  >
                    Urutan Tampil Arena
                  </Link>

                  <Link
                    href="/live-score"
                    className="inline-flex items-center px-3 py-3 text-sm font-semibold text-[#C8D6EA] hover:text-white underline underline-offset-4 decoration-[#E89B00]/70 transition-all active:scale-[0.97]"
                  >
                    Klasemen &amp; Nilai
                  </Link>
                </motion.div>
              </div>

              {/* Right Column: Open Anatomical Logo Concept (No Outer Card Box) */}
              <div className="lg:col-span-6">
                <LogoConceptShowcase />
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            3. OPEN CHAMPIONSHIP FACT STRIP (FULL-BLEED DEEP NAVY, NO CARDS)
           ===================================================================== */}
        <section className="bg-[#071121] border-y border-[#1E3A63]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-8 sm:py-10">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-8 gap-x-6 lg:gap-0 lg:divide-x lg:divide-[#1E3A63]">
              <div className="lg:pr-8">
                <div className="text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                  <CountUpMetric target={70} suffix=" Basis" />
                </div>
                <div className="text-sm font-semibold text-[#E89B00] mt-1">Kuota Maksimal</div>
                <p className="text-xs text-[#A9BEDB] mt-1">Minimal 2 Regu/Sangga tiap basis</p>
              </div>

              <div className="lg:px-8">
                <div className="text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                  <CountUpMetric target={329} suffix=" Piala" />
                </div>
                <div className="text-sm font-semibold text-[#E89B00] mt-1">Total Kejuaraan</div>
                <p className="text-xs text-[#A9BEDB] mt-1">25 piala umum &amp; 304 piala tetap</p>
              </div>

              <div className="lg:px-8">
                <div className="text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                  <CountUpMetric target={16} suffix=" Orang" />
                </div>
                <div className="text-sm font-semibold text-[#E89B00] mt-1">Pasukan LKBB</div>
                <p className="text-xs text-[#A9BEDB] mt-1">Per basis termasuk Danton (8 menit)</p>
              </div>

              <div className="lg:pl-8">
                <div className="text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                  <CountUpMetric target={400000} prefix="Rp" formatIndonesian />
                </div>
                <div className="text-sm font-semibold text-[#E89B00] mt-1">Biaya per Regu</div>
                <p className="text-xs text-[#A9BEDB] mt-1">8 orang/regu (4 Soal, 2 Sem, 2 Morse)</p>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            4. LAYANAN ARENA & RINGKASAN PELAKSANAAN (CRISP OFF-WHITE BAND)
           ===================================================================== */}
        <section id="layanan" className="bg-[#F6F7FA] text-[#0B1930] py-16 sm:py-24">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
              {/* Left 5 Cols: Summary Ledger */}
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0B1930] leading-tight">
                    Layanan Arena &amp; Informasi Resmi
                  </h2>
                  <p className="text-sm sm:text-[15px] text-[#3B4D6B] mt-3 leading-relaxed">
                    Pantau giliran tampil lapangan utama, cari ruangan transit barak pangkalan,
                    cek hasil rekapitulasi nilai dewan juri, atau unduh petunjuk pelaksanaan AGP IV
                    2027.
                  </p>
                </div>

                {/* Clean Typographic Event Spec Ledger */}
                <dl className="border-t border-[#CFD9E8] divide-y divide-[#CFD9E8] text-sm">
                  <div className="py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="font-semibold text-[#475569]">Hari Pelaksanaan</dt>
                    <dd className="font-semibold text-[#0B1930] sm:text-right">
                      Sabtu 03 April (SMP/SMA) &amp; Minggu 04 April 2027 (SD/MI)
                    </dd>
                  </div>
                  <div className="py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="font-semibold text-[#475569]">Jam Mulai &amp; Lokasi</dt>
                    <dd className="font-semibold text-[#0B1930] sm:text-right">
                      07.00 WIB &middot; Kampus SMKN 1 Soreang
                    </dd>
                  </div>
                  <div className="py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="font-semibold text-[#475569]">Standar LKBB</dt>
                    <dd className="font-semibold text-[#0B1930] sm:text-right">
                      PERPANG TNI No. 58 Tahun 2018 (20 &times; 12 m)
                    </dd>
                  </div>
                  <div className="py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="font-semibold text-[#475569]">Rekening Pendaftaran</dt>
                    <dd className="font-semibold text-[#0B1930] sm:text-right">
                      Bank Mandiri{' '}
                      <span className="font-mono tabular-nums">1310025740954</span> (a.n. Muhammad
                      Redittia)
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Right 7 Cols: Interactive Directory List (Not a 4-Card Grid) */}
              <div className="lg:col-span-7 bg-white border border-[#D8E1EE] rounded-xl overflow-hidden shadow-sm">
                <div className="divide-y divide-[#E4EBF5]">
                  {PORTAL_CARDS.map((card) => {
                    const isLiveArena = card.href === '/schedule';
                    const rowInner = (
                      <div className="group px-6 py-6 sm:px-7 sm:py-7 flex items-center justify-between gap-5 hover:bg-[#F8FAFD] transition-all active:scale-[0.99]">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <h3 className="text-base sm:text-lg font-bold text-[#0B1930] group-hover:text-[#09540C] transition-colors">
                              {card.title}
                            </h3>
                            {isLiveArena && (
                              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#DCFCE7] border border-[#BBF7D0] text-[11px] font-semibold text-[#09540C]">
                                <span
                                  className="w-1.5 h-1.5 rounded-full bg-[#09540C] animate-pulse"
                                  aria-hidden="true"
                                />
                                <span>Live Arena</span>
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-[#475569] leading-relaxed">{card.subtitle}</p>
                        </div>

                        <div className="shrink-0 inline-flex items-center gap-1.5 text-sm font-bold text-[#0B1930] group-hover:text-[#D61A13] transition-colors">
                          <span className="hidden sm:inline">{card.actionLabel}</span>
                          {card.isDownload ? (
                            <Download className="w-4 h-4 text-[#E89B00] transition-transform duration-200 group-hover:translate-y-0.5" />
                          ) : (
                            <ArrowUpRight className="w-4 h-4 text-[#E89B00] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          )}
                        </div>
                      </div>
                    );

                    return card.isDownload ? (
                      <a
                        key={card.id}
                        href={card.href}
                        download={JUKLAK_DOWNLOAD_NAME}
                        className="block"
                      >
                        {rowInner}
                      </a>
                    ) : (
                      <Link key={card.id} href={card.href} className="block">
                        {rowInner}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            5. TIGA PERIODE KEJUARAAN (PURE WHITE PAPER + FLAGSHIP DARK FEATURE)
           ===================================================================== */}
        <section id="periode" className="bg-white text-[#0B1930] py-16 sm:py-24 border-t border-[#E4EBF5]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-8 space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0B1930]">
                  Tiga Periode Kejuaraan AGP IV
                </h2>
                <p className="text-sm sm:text-[15px] text-[#475569] mt-2 leading-relaxed">
                  Seluruh mata lomba untuk golongan Penggalang SD/MI, SMP/MTs, dan Penegak
                  SMA/SMK/MA tersusun ke dalam tiga periode penilaian berurutan sesuai Juklak 2027.
                </p>
              </div>
              <a
                href={JUKLAK_PDF_URL}
                download={JUKLAK_DOWNLOAD_NAME}
                className="inline-flex items-center gap-2 text-sm font-bold text-[#0B1930] hover:text-[#D61A13] underline underline-offset-4 decoration-[#E89B00] transition-colors self-start md:self-end"
              >
                <Download className="w-4 h-4" />
                <span>Baca rincian pasal di Juklak PDF (18 halaman)</span>
              </a>
            </div>

            {/* Flagship Feature: PERIODE III (Arena Utama & Grand Final) */}
            <div className="relative rounded-2xl bg-[#0B1930] border border-[#1E3A63] hover:border-[#E89B00]/65 text-white overflow-hidden grid grid-cols-1 lg:grid-cols-12 transition-all duration-200 hover:-translate-y-0.5">
              <TriColorCornerRibbon position="bottom-left" />

              <div className="relative z-10 lg:col-span-7 p-7 pb-14 sm:p-10 sm:pb-16 lg:p-12 lg:pb-16 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <span className="inline-block text-xs font-bold text-[#E89B00]">
                    Periode III &middot; Arena Utama &amp; Panggung Grand Final
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white leading-snug">
                    {periodeIII.title}
                  </h3>
                  <p className="text-sm sm:text-[15px] text-[#D3DFEE] leading-relaxed">
                    {periodeIII.scope}
                  </p>
                </div>

                <div className="pt-5 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-xs text-[#9DB3D1]">Komposisi Nilai LKBB</div>
                    <div className="font-bold text-[#E89B00] mt-0.5">{periodeIII.weight}</div>
                  </div>
                  <div>
                    <div className="text-xs text-[#9DB3D1]">Lokasi Pertandingan</div>
                    <div className="font-semibold text-white mt-0.5">{periodeIII.arena}</div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-[#071121]">
                <img
                  src="/images/landing/card-lkbb.jpg"
                  alt="Penampilan Pasukan LKBB di Lapangan Utama SMKN 1 Soreang"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>

            {/* Supporting Editorial Columns: PERIODE I & PERIODE II (Open Typography + Functional Brand Top Rule) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-14 pt-2">
              {/* Periode I (Crimson Red Top Bar) */}
              <div className="border-t-4 border-[#D61A13] hover:border-[#B91C1C] pt-6 space-y-4 transition-transform duration-200 hover:-translate-y-0.5">
                <div className="text-xs font-bold text-[#D61A13]">
                  Periode I &middot; Pra-Lomba &amp; Seleksi Daring
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#0B1930] leading-snug">
                  {periodeI.title}
                </h3>
                <p className="text-sm text-[#3B4D6B] leading-relaxed">{periodeI.scope}</p>
                <div className="pt-3 border-t border-[#E4EBF5] flex flex-wrap justify-between gap-2 text-xs text-[#475569]">
                  <span>
                    Ketentuan: <strong className="text-[#0B1930]">{periodeI.weight}</strong>
                  </span>
                  <span>
                    Tempat: <strong className="text-[#0B1930]">{periodeI.arena}</strong>
                  </span>
                </div>
              </div>

              {/* Periode II (Forest Green Top Bar) */}
              <div className="border-t-4 border-[#09540C] hover:border-[#15803D] pt-6 space-y-4 transition-transform duration-200 hover:-translate-y-0.5">
                <div className="text-xs font-bold text-[#09540C]">
                  Periode II &middot; Materi Kepramukaan Regu
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#0B1930] leading-snug">
                  {periodeII.title}
                </h3>
                <p className="text-sm text-[#3B4D6B] leading-relaxed">{periodeII.scope}</p>
                <div className="pt-3 border-t border-[#E4EBF5] flex flex-wrap justify-between gap-2 text-xs text-[#475569]">
                  <span>
                    Kategori: <strong className="text-[#0B1930]">{periodeII.weight}</strong>
                  </span>
                  <span>
                    Arena: <strong className="text-[#0B1930]">{periodeII.arena}</strong>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            6. JADWAL & AGENDA PENTING (DEEP NAVY + TRUE VERTICAL TIMELINE)
           ===================================================================== */}
        <section id="agenda" className="relative bg-[#0B1930] text-white py-16 sm:py-24 overflow-hidden">
          <TriColorCornerRibbon position="top-right" />

          <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
              {/* Left 5 Cols: Heading + Venue SMKN 1 Soreang Card (Opsi A) */}
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
                    Jadwal &amp; Agenda Penting
                  </h2>
                  <p className="text-sm sm:text-[15px] text-[#C8D6EA] mt-3 leading-relaxed">
                    Catat batas waktu pendaftaran, pelaksanaan Jumpa Teknik, daftar ulang berkas,
                    hingga dua hari perlombaan utama di Kampus SMKN 1 Soreang.
                  </p>
                </div>

                <div className="rounded-xl border border-[#1E3A63] bg-[#071121] p-5 sm:p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-semibold text-[#E89B00]">
                        Lokasi Pelaksanaan Resmi
                      </span>
                      <h3 className="text-base sm:text-lg font-extrabold text-white mt-0.5">
                        SMK Negeri 1 Soreang
                      </h3>
                      <p className="text-xs text-[#C8D6EA] mt-1 leading-relaxed flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#E89B00] shrink-0 mt-0.5" />
                        <span>Jl. Nyalindung No. 01, Kec. Soreang, Kab. Bandung, Jawa Barat</span>
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-md bg-[#112340] border border-[#1E3A63] font-mono tabular-nums text-xs font-bold text-[#E89B00] shrink-0">
                      20 &times; 12 m
                    </span>
                  </div>

                  <dl className="pt-3.5 border-t border-[#1E3A63] grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <dt className="text-[#9DB3D1]">Daftar Ulang Hari-H</dt>
                      <dd className="font-bold text-white mt-0.5">Mulai 06.00 WIB</dd>
                    </div>
                    <div>
                      <dt className="text-[#9DB3D1]">Sekretariat Lomba</dt>
                      <dd className="font-bold text-white mt-0.5">10.00–16.00 WIB</dd>
                    </div>
                  </dl>

                  <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=SMKN+1+Soreang+Kabupaten+Bandung"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#162E52] border border-[#2B4C7E] text-xs font-semibold text-white hover:border-[#E89B00] hover:text-[#E89B00] transition-all active:scale-[0.97]"
                    >
                      <span>Buka Lokasi di Google Maps</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#E89B00]" />
                    </a>
                    <span className="text-xs text-[#9DB3D1]">329 Piala Bergilir &amp; Tetap</span>
                  </div>
                </div>

                <Link
                  href="/live-score"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E89B00] text-[#0B1930] text-sm font-bold hover:bg-[#F5AE18] transition-all active:scale-[0.97]"
                >
                  <span>Pantau Klasemen &amp; Pengumuman Juara</span>
                </Link>
              </div>

              {/* Right 7 Cols: Vertical Stepped Timeline with Scroll Progress */}
              <div className="lg:col-span-7">
                <ol
                  ref={timelineRef}
                  className="relative border-l-2 border-white/15 pl-7 sm:pl-9 space-y-9"
                >
                  {/* Scroll-linked Golden Amber fill line */}
                  <motion.span
                    aria-hidden="true"
                    style={shouldReduceMotion ? undefined : { scaleY: timelineProgress }}
                    className={`pointer-events-none absolute -left-[2px] top-0 bottom-0 w-[2px] origin-top bg-[#E89B00] ${
                      shouldReduceMotion ? 'opacity-100' : ''
                    }`}
                  />

                  {TIMELINE_DATA.map((item, idx) => {
                    const isMain = item.step === '04';
                    return (
                      <motion.li
                        key={item.step}
                        initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.35 }}
                        transition={{ duration: 0.3, delay: idx * 0.05, ease: 'easeOut' }}
                        className="relative"
                      >
                        <span
                          aria-hidden="true"
                          className={`absolute -left-[36px] sm:-left-[44px] top-1.5 w-3.5 h-3.5 rounded-full border-2 ${
                            isMain
                              ? 'bg-[#E89B00] border-[#E89B00]'
                              : 'bg-[#0B1930] border-[#E89B00]'
                          }`}
                        />
                        <div className="text-xs font-semibold text-[#E89B00] tabular-nums">
                          {item.date}
                        </div>
                        <h3 className="text-lg sm:text-xl font-bold text-white mt-1">
                          {item.title}
                        </h3>
                        <p className="text-sm text-[#D3DFEE] leading-relaxed mt-2">
                          {item.description}
                        </p>
                      </motion.li>
                    );
                  })}
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            7. NARAHUBUNG & PERTANYAAN UMUM (CRISP OFF-WHITE SURFACE)
           ===================================================================== */}
        <section id="faq" className="bg-[#F6F7FA] text-[#0B1930] py-16 sm:py-24">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
              {/* Left 5 Cols: Contacts & Secretariat (Open Editorial Typography, Zero Nested Boxes) */}
              <div className="lg:col-span-5 space-y-8">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1930]">
                    Narahubung Sangga Kerja
                  </h2>
                  <p className="text-sm text-[#475569] mt-2 leading-relaxed">
                    Pertanyaan pendaftaran, konfirmasi transfer, dan ketentuan teknis dapat
                    disampaikan langsung kepada panitia resmi.
                  </p>
                </div>

                <div className="border-t border-[#CFD9E8] divide-y divide-[#CFD9E8]">
                  {CONTACT_PERSONS.map((person) => {
                    const cleanNumber = person.phone.replace(/[^0-9]/g, '');
                    const waNumber = cleanNumber.startsWith('0')
                      ? '62' + cleanNumber.slice(1)
                      : cleanNumber;
                    return (
                      <div
                        key={person.name}
                        className="py-4 flex items-center justify-between gap-4"
                      >
                        <div>
                          <div className="font-bold text-[#0B1930] text-sm">{person.name}</div>
                          <div className="text-xs text-[#475569] mt-0.5">{person.role}</div>
                        </div>
                        <a
                          href={`https://wa.me/${waNumber}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#09540C] hover:text-[#D61A13] transition-colors shrink-0 tabular-nums"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>{person.phone}</span>
                        </a>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2 flex items-start gap-3 text-sm text-[#3B4D6B]">
                  <MapPin className="w-4 h-4 text-[#D61A13] shrink-0 mt-1" />
                  <div>
                    <div className="font-bold text-[#0B1930]">Sekretariat Pendaftaran</div>
                    <p className="text-xs leading-relaxed mt-0.5">
                      Kampus SMK Negeri 1 Soreang, Jl. Nyalindung No. 01, Kec. Soreang, Kabupaten
                      Bandung, Jawa Barat. Buka Senin s.d. Sabtu pukul 10.00–16.00 WIB (Minggu
                      tutup).
                    </p>
                  </div>
                </div>
              </div>

              {/* Right 7 Cols: Editorial Hairline FAQ Accordion */}
              <div className="lg:col-span-7">
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#0B1930] mb-6">
                  Pertanyaan yang Sering Diajukan
                </h3>

                <div className="border-t border-[#CFD9E8] divide-y divide-[#CFD9E8]">
                  {FAQ_DATA.map((item, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div key={idx}>
                        <button
                          type="button"
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          aria-expanded={isOpen}
                          className="w-full py-5 text-left flex items-center justify-between gap-4 cursor-pointer group"
                        >
                          <span className="text-sm sm:text-base font-bold text-[#0B1930] group-hover:text-[#09540C] transition-colors">
                            {item.q}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-[#0B1930] shrink-0 transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-[#D61A13]' : ''
                            }`}
                          />
                        </button>

                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: 'easeOut' }}
                              className="overflow-hidden"
                            >
                              <p className="pb-5 pr-6 text-sm text-[#3B4D6B] leading-relaxed">
                                {item.a}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* =====================================================================
          8. FOOTER (COMPACT & PURPOSEFUL)
         ===================================================================== */}
      <footer className="bg-[#071121] border-t border-[#1E3A63] text-[#A9BEDB] py-10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src="/images/kirani-color.png"
              alt="Logo Resmi Ambalan Ki Hajar Dewantara & R.A. Kartini"
              className="h-14 sm:h-16 w-auto object-contain shrink-0"
            />
            <div className="text-xs sm:text-sm leading-relaxed">
              <div className="font-bold text-white">
                Sangga Kerja AGP IV 2027 &middot; SMKN 1 Soreang
              </div>
              <div className="text-xs text-[#A9BEDB]">
                Ambalan Ki Hajar Dewantara &amp; R.A. Kartini (04.105–04.106)
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#C8D6EA]">
            <Link href="/schedule" className="hover:text-white transition-colors">
              Urutan Tampil
            </Link>
            <Link href="/barack" className="hover:text-white transition-colors">
              Direktori Barak
            </Link>
            <Link href="/live-score" className="hover:text-white transition-colors">
              Klasemen Juara
            </Link>
            <a
              href={JUKLAK_PDF_URL}
              download={JUKLAK_DOWNLOAD_NAME}
              className="text-[#E89B00] font-semibold hover:underline"
            >
              Unduh Juklak PDF
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
