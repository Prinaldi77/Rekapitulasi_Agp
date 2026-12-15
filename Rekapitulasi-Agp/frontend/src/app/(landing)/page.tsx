'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  Download,
  Radio,
  MapPin,
  Trophy,
  ChevronDown,
  CheckCircle2,
  AlertTriangle,
  Phone,
  X,
  ExternalLink,
} from 'lucide-react';
import {
  JUKLAK_PDF_URL,
  JUKLAK_DOWNLOAD_NAME,
  HERO_STATS,
  PORTAL_CARDS,
  COMPETITION_PERIODS,
  TIMELINE_DATA,
  FAQ_DATA,
  CONTACT_PERSONS,
} from '@/data/landingData';

const EASE_AWWWARDS: [number, number, number, number] = [0.16, 1, 0.3, 1];

function MaskRevealLine({
  children,
  delay = 0,
  duration = 0.8,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
}) {
  return (
    <span className={`block overflow-hidden pb-[0.06em] -mb-[0.06em] ${className}`}>
      <motion.span
        className="block will-change-transform"
        initial={{ y: '105%', opacity: 0 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{ duration, delay, ease: EASE_AWWWARDS }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export default function LandingPage() {
  const [activeNav, setActiveNav] = useState<
    'HOME' | 'PORTAL' | 'KATEGORI' | 'TIMELINE' | 'FAQ'
  >('HOME');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Sync active section based on scroll position
  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      const portalEl = document.getElementById('portal');
      const kategoriEl = document.getElementById('kategori');
      const timelineEl = document.getElementById('timeline');
      const faqEl = document.getElementById('faq');

      if (faqEl && y >= faqEl.offsetTop - 240) {
        setActiveNav('FAQ');
      } else if (timelineEl && y >= timelineEl.offsetTop - 240) {
        setActiveNav('TIMELINE');
      } else if (kategoriEl && y >= kategoriEl.offsetTop - 240) {
        setActiveNav('KATEGORI');
      } else if (portalEl && y >= portalEl.offsetTop - 240) {
        setActiveNav('PORTAL');
      } else {
        setActiveNav('HOME');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative min-h-screen bg-[#0B1930] text-[#FFFFFF] selection:bg-[#E89B00] selection:text-[#0B1930]">
      <div className="agp-ribbon-bar h-1 w-full" aria-hidden="true" />
      <div className="relative z-10">
      {/* =====================================================================
          1. NAVIGATION BAR
         ===================================================================== */}
      <header className="sticky top-0 z-40 bg-[#0B1930]/95 border-b border-[#1E3A63] backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          {/* Brand Identity */}
          <Link href="/" className="flex items-center gap-3 group">
            <img
              src="/images/agp-iv-2027-logo.png"
              alt="Logo Resmi AGP IV 2027"
              className="h-11 w-auto object-contain shrink-0 group-hover:opacity-90 transition-opacity"
            />
            <div className="hidden sm:flex flex-col">
              <span className="text-sm font-bold tracking-wider text-white uppercase">
                AGP IV <span className="text-[#E89B00]">2027</span>
              </span>
              <span className="text-xs font-mono tracking-wider text-[#8EA4C4]">
                SMKN 1 SOREANG
              </span>
            </div>
          </Link>

          {/* Section Navigation Links */}
          <nav aria-label="Navigasi Utama" className="hidden lg:flex items-center gap-1.5 p-1 rounded-xl bg-[#162E52] border border-[#25487A]">
            {[
              { id: 'HOME', label: 'Beranda', target: 'home' },
              { id: 'PORTAL', label: 'Akses Portal', target: 'portal' },
              { id: 'KATEGORI', label: 'Periode Lomba', target: 'kategori' },
              { id: 'TIMELINE', label: 'Jadwal Agenda', target: 'timeline' },
              { id: 'FAQ', label: 'FAQ & Kontak', target: 'faq' },
            ].map((item) => {
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.target)}
                  className={`relative px-4 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                    active ? 'text-[#0B1930]' : 'text-[#C8D6EA] hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="landing-active-tab"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-[#E89B00]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-2.5">
            <a
              href={JUKLAK_PDF_URL}
              download={JUKLAK_DOWNLOAD_NAME}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#162E52] border border-[#25487A] text-xs font-bold text-[#E89B00] hover:bg-[#162E52] hover:border-[#E89B00] transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Juklak PDF</span>
            </a>

            <Link
              href="/schedule"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E89B00] text-[#0B1930] text-xs font-extrabold hover:bg-[#F5B027] transition-colors shadow-sm"
            >
              <Radio className="w-4 h-4" />
              <span>Portal Live Arena</span>
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* =====================================================================
            2. HERO SECTION (EDITORIAL TECH / BENTO STAGE)
           ===================================================================== */}
        <section id="home" className="pt-14 sm:pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          {/* Institutional Header Badge */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE_AWWWARDS }}
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#112340] border border-[#1E3A63] text-xs font-mono font-semibold tracking-widest text-[#C8D6EA] mb-6"
          >
            <span className="w-2 h-2 rounded-full bg-[#E89B00]" />
            <span>PRAMUKA SMKN 1 SOREANG • TINGKAT JAWA BARAT</span>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Column: Editorial Headline & Actions */}
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-1.5">
                <MaskRevealLine delay={0.05} duration={0.85}>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-[1.12]">
                    Lomba Aktivitas Gerakan Pramuka
                  </h1>
                </MaskRevealLine>
                <MaskRevealLine delay={0.12} duration={0.85}>
                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#E89B00] leading-[1.12]">
                    (AGP) SMKN 1 Soreang.
                  </h2>
                </MaskRevealLine>
              </div>

              {/* Bounded Line-Length Description (~65ch) */}
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.2, ease: EASE_AWWWARDS }}
                className="text-base sm:text-lg text-[#C8D6EA] leading-relaxed max-w-xl"
              >
                Diselenggarakan oleh Sangga Kerja Ambalan{' '}
                <strong className="text-white font-semibold">
                  Ki Hajar Dewantara &amp; R.A. Kartini 04.105–04.106
                </strong>.
                Memperebutkan{' '}
                <strong className="text-[#E89B00] font-semibold">106 Kategori Piala</strong>{' '}
                tingkat Penggalang SD/SMP dan Penegak SMA/SMK se-Jawa Barat dengan transparansi
                rekapitulasi nilai terpadu.
              </motion.p>

              {/* Action Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.28, ease: EASE_AWWWARDS }}
                className="flex flex-wrap items-center gap-3 pt-2"
              >
                <a
                  href={JUKLAK_PDF_URL}
                  download={JUKLAK_DOWNLOAD_NAME}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#E89B00] text-[#0B1930] text-sm font-bold hover:bg-[#F5B027] transition-colors shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh Juklak Resmi (PDF)</span>
                </a>

                <Link
                  href="/schedule"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#112340] border border-[#1E3A63] text-sm font-semibold text-white hover:border-[#E89B00] hover:text-[#E89B00] transition-colors"
                >
                  <Radio className="w-4 h-4 text-[#E89B00]" />
                  <span>Urutan Tampil Lapangan</span>
                </Link>

                <Link
                  href="/barack"
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#112340] border border-[#1E3A63] text-sm font-semibold text-[#8EA4C4] hover:text-white hover:border-[#E89B00] transition-colors"
                >
                  <MapPin className="w-4 h-4 text-[#8EA4C4]" />
                  <span>Direktori Barak</span>
                </Link>
              </motion.div>
            </div>

            {/* Right Column: Official AGP IV 2027 Brand Identity Showcase */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.16, ease: EASE_AWWWARDS }}
              className="lg:col-span-6"
            >
              <div className="relative rounded-3xl bg-[#112340] border border-[#1E3A63] overflow-hidden p-6 sm:p-8 shadow-2xl">
                <div className="agp-ribbon-bar absolute top-0 inset-x-0 h-1.5" aria-hidden="true" />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#E89B00]/15 blur-3xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#D61A13]/15 blur-3xl"
                />

                <div className="relative z-10 flex flex-col items-center text-center space-y-6">
                  <div className="w-full flex items-center justify-between text-xs font-mono">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#071121] border border-[#1E3A63] text-[#E89B00] font-bold">
                      <span className="w-2 h-2 rounded-full bg-[#D61A13]" />
                      AGP IV • 2027
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#09540C]/40 border border-[#09540C] text-[#FFFFFF] font-semibold">
                      TINGKAT JAWA BARAT
                    </span>
                  </div>

                  <div className="py-4 px-2 w-full flex items-center justify-center rounded-2xl bg-[#0B1930]/80 border border-[#1E3A63]/80">
                    <img
                      src="/images/agp-iv-2027-logo.png"
                      alt="Logo Resmi Aktivitas Gerakan Pramuka IV 2027"
                      className="w-full max-w-[380px] h-auto object-contain drop-shadow-[0_12px_28px_rgba(0,0,0,0.55)]"
                    />
                  </div>

                  <div className="w-full flex flex-wrap items-center justify-center gap-2 text-[11px] font-mono font-bold tracking-wider uppercase">
                    <span className="px-3 py-1 rounded-lg bg-[#071121] border border-[#1E3A63] text-[#E89B00]">
                      Berani
                    </span>
                    <span className="px-3 py-1 rounded-lg bg-[#071121] border border-[#1E3A63] text-[#FFFFFF]">
                      Dinamis
                    </span>
                    <span className="px-3 py-1 rounded-lg bg-[#071121] border border-[#1E3A63] text-[#C8D6EA]">
                      Modern
                    </span>
                    <span className="px-3 py-1 rounded-lg bg-[#071121] border border-[#1E3A63] text-[#4ADE80]">
                      Progresif
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Championship Event Summary Strip */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.24, ease: EASE_AWWWARDS }}
            className="mt-10 rounded-2xl bg-[#112340] border border-[#1E3A63] p-5 sm:p-6 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E3A63] pb-3.5 mb-4">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#E89B00]" />
                <span className="text-xs font-mono font-bold tracking-wider text-[#E89B00] uppercase">
                  RINGKASAN EVENT
                </span>
                <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-[#D61A13] text-[#FFFFFF]">
                  AGP IV / 2027
                </span>
              </div>

              <Link
                href="/live-score"
                className="inline-flex items-center justify-center gap-2 py-2 px-3.5 rounded-lg bg-[#162E52] border border-[#1E3A63] text-xs font-bold text-white hover:border-[#E89B00] hover:text-[#E89B00] transition-colors"
              >
                <Trophy className="w-4 h-4 text-[#E89B00]" />
                <span>Lihat Klasemen &amp; Rekapitulasi</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <div className="text-xs font-mono text-[#8EA4C4] uppercase tracking-wider">Lokasi Pelaksanaan</div>
                <div className="font-semibold text-white text-sm mt-0.5">
                  Kampus SMK Negeri 1 Soreang, Kab. Bandung
                </div>
              </div>

              <div>
                <div className="text-xs font-mono text-[#8EA4C4] uppercase tracking-wider">Edisi &amp; Tahun Lomba</div>
                <div className="font-semibold text-white text-sm mt-0.5">
                  AGP IV Tahun 2027 (Pukul 06.00 WIB – Selesai)
                </div>
              </div>

              <div>
                <div className="text-xs font-mono text-[#8EA4C4] uppercase tracking-wider">Standar Acuan LKBB</div>
                <div className="font-semibold text-white text-sm mt-0.5">
                  PERPANG TNI Nomor 58 Tahun 2018 (Kavling 20 x 12 m)
                </div>
              </div>

              <div>
                <div className="text-xs font-mono text-[#8EA4C4] uppercase tracking-wider">Total Kejuaraan</div>
                <div className="font-bold text-[#E89B00] text-sm mt-0.5">
                  106 Kategori Piala (Piala Bergilir &amp; Tetap)
                </div>
              </div>
            </div>
          </motion.div>

          {/* Metrics Bento Grid (Editorial Telemetry) */}
          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {HERO_STATS.map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.08, ease: EASE_AWWWARDS }}
                className="rounded-2xl bg-[#112340] border border-[#1E3A63] hover:border-[#E89B00]/60 transition-colors p-5 flex flex-col justify-between shadow-sm"
              >
                <div className="flex items-center justify-between text-xs font-mono text-[#8EA4C4] mb-3">
                  <span>METRIK #{`0${idx + 1}`}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E89B00]/80" />
                </div>
                <div>
                  <div className="text-3xl sm:text-4xl font-black font-mono text-white tracking-tight">
                    {stat.value}
                  </div>
                  <div className="text-xs font-bold font-mono tracking-wider text-[#E89B00] mt-2 uppercase">
                    {stat.label}
                  </div>
                  {stat.desc && (
                    <div className="text-xs text-[#C8D6EA] mt-1 leading-relaxed">{stat.desc}</div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* =====================================================================
            3. PORTAL ACCESS CARDS (BENTO MODULAR)
           ===================================================================== */}
        <section id="portal" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[#1E3A63]">
          <div className="mb-8">
            <span className="text-xs font-mono font-bold tracking-wider text-[#E89B00] uppercase">
              AKSES CEPAT ARENA
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1">
              Portal Layanan &amp; Informasi Kegiatan
            </h2>
            <p className="text-sm text-[#C8D6EA] mt-1 max-w-xl">
              Akses instan ke fasilitas pemantauan jadwal tampil langsung, pemetaan barak peserta,
              rekapitulasi nilai juri, serta berkas regulasi resmi.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PORTAL_CARDS.map((card, idx) => {
              const content = (
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: idx * 0.08, ease: EASE_AWWWARDS }}
                  className="h-full flex flex-col justify-between rounded-2xl bg-[#112340] border border-[#1E3A63] hover:border-[#E89B00]/70 transition-colors p-5 group shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="px-2.5 py-1 rounded text-xs font-mono font-bold text-[#0B1930] bg-[#E89B00]">
                        {card.badge}
                      </span>
                      <span className="text-xs font-mono text-[#8EA4C4] font-semibold">{card.code}</span>
                    </div>

                    <h3 className="text-base font-bold text-white group-hover:text-[#E89B00] transition-colors leading-snug">
                      {card.title}
                    </h3>
                    <p className="text-xs text-[#C8D6EA] mt-2 leading-relaxed">
                      {card.subtitle}
                    </p>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-[#1E3A63] flex items-center justify-between text-xs font-semibold text-[#E89B00]">
                    <span>{card.actionLabel || 'Buka Layanan'}</span>
                    {card.isDownload ? (
                      <Download className="w-4 h-4" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    )}
                  </div>
                </motion.div>
              );

              return card.isDownload ? (
                <a
                  key={card.id}
                  href={card.href}
                  download={JUKLAK_DOWNLOAD_NAME}
                  className="block h-full"
                >
                  {content}
                </a>
              ) : (
                <Link key={card.id} href={card.href} className="block h-full">
                  {content}
                </Link>
              );
            })}
          </div>
        </section>

        {/* =====================================================================
            4. EMPAT PERIODE KEJUARAAN (EXECUTIVE BENTO GRID)
           ===================================================================== */}
        <section id="kategori" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[#1E3A63]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <span className="text-xs font-mono font-bold tracking-wider text-[#E89B00] uppercase">
                STRUKTUR PENILAIAN LOMBA
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1">
                Empat Periode Kejuaraan AGP
              </h2>
              <p className="text-sm text-[#C8D6EA] mt-1 max-w-xl">
                Seluruh perlombaan terbagi ke dalam 4 periode penilaian terpadu untuk jenjang
                Penggalang SD/SMP dan Penegak SMA/SMK.
              </p>
            </div>

            <a
              href={JUKLAK_PDF_URL}
              download={JUKLAK_DOWNLOAD_NAME}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#162E52] border border-[#1E3A63] text-xs font-semibold text-white hover:border-[#E89B00] transition-colors self-start md:self-end"
            >
              <Download className="w-4 h-4 text-[#E89B00]" />
              <span>Unduh Juklak Lengkap (PDF)</span>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {COMPETITION_PERIODS.map((period, idx) => (
              <motion.div
                key={period.period}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.08, ease: EASE_AWWWARDS }}
                className={`rounded-2xl p-6 sm:p-7 border flex flex-col justify-between shadow-sm transition-colors ${
                  period.highlight
                    ? 'bg-[#112340] border-[#E89B00]/70'
                    : 'bg-[#112340] border-[#1E3A63] hover:border-[#25487A]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-mono font-bold text-[#E89B00] tracking-wider">
                      {period.period}
                    </span>
                    <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-[#0B1930] text-[#8EA4C4] border border-[#1E3A63]">
                      {period.code}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white tracking-tight leading-snug">
                    {period.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#C8D6EA] mt-2.5 leading-relaxed">
                    {period.scope}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#1E3A63] text-xs space-y-1.5">
                  <div className="flex items-center justify-between text-[#8EA4C4]">
                    <span className="font-mono text-xs text-[#8EA4C4] uppercase tracking-wider">Bobot:</span>
                    <span className="text-white font-medium">{period.weight}</span>
                  </div>
                  <div className="flex items-center justify-between text-[#8EA4C4]">
                    <span className="font-mono text-xs text-[#8EA4C4] uppercase tracking-wider">Arena:</span>
                    <span className="text-white font-medium">{period.arena}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Regulatory & Trophy Showcase Callout */}
          <div className="mt-8 rounded-2xl bg-[#112340] border border-[#1E3A63] overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 relative h-[240px] sm:h-[280px] border-b lg:border-b-0 lg:border-r border-[#1E3A63] overflow-hidden bg-[#071121]">
              <img
                src="/images/landing/card-trophy.jpg"
                alt="Piala Kejuaraan AGP IV 2027"
                className="w-full h-full object-cover object-center opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1930] via-[#0B1930]/35 to-transparent" />
              <div className="absolute bottom-4 left-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0B1930]/90 border border-[#E89B00]/50 text-xs font-mono font-bold text-[#E89B00]">
                <Trophy className="w-3.5 h-3.5" />
                <span>106 KATEGORI PIALA • AGP IV 2027</span>
              </div>
            </div>

            <div className="lg:col-span-7 p-6 sm:p-8 space-y-4">
              <div className="text-xs font-mono font-bold text-[#E89B00] uppercase tracking-wider">
                106 KATEGORI PIALA • REGULASI RESMI &amp; TEKNIS DETAIL
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-snug">
                Memperebutkan Piala Bergilir &amp; Tetap Tingkat Jawa Barat
              </h3>
              <p className="text-xs sm:text-sm text-[#C8D6EA] max-w-2xl leading-relaxed">
                Rincian pasal perlombaan, seragam, daftar urutan aba-aba PBB LKBB lengkap, formulir pendaftaran, dan lampiran resmi tercantum di dalam berkas Petunjuk Pelaksanaan (Juklak) PDF.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={JUKLAK_PDF_URL}
                  download={JUKLAK_DOWNLOAD_NAME}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E89B00] text-[#0B1930] text-xs font-bold hover:bg-[#F5B027] transition-colors shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh Juklak PDF Resmi</span>
                </a>
                <Link
                  href="/live-score"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#162E52] border border-[#1E3A63] text-xs font-bold text-white hover:border-[#E89B00] hover:text-[#E89B00] transition-colors"
                >
                  <Trophy className="w-4 h-4 text-[#E89B00]" />
                  <span>Pantau Klasemen Juara</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            6. TIMELINE & JADWAL KEGIATAN
           ===================================================================== */}
        <section id="timeline" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[#1E3A63]">
          <div className="mb-8">
            <span className="text-xs font-mono font-bold tracking-wider text-[#E89B00] uppercase">
              RANGKAIAN TAHAPAN KEGIATAN
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1">
              Jadwal &amp; Agenda Penting
            </h2>
            <p className="text-sm text-[#C8D6EA] mt-1 max-w-xl">
              Catat tanggal pelaksanaan pendaftaran, technical meeting, daftar ulang, serta hari
              perlombaan utama di Kampus SMK Negeri 1 Soreang.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {TIMELINE_DATA.map((item, idx) => {
              const isMain = item.step === '04';
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: idx * 0.08, ease: EASE_AWWWARDS }}
                  className={`rounded-2xl p-6 border flex flex-col justify-between shadow-sm transition-colors ${
                    isMain
                      ? 'bg-[#162E52] border-[#E89B00]/80'
                      : 'bg-[#112340] border-[#1E3A63]'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-[#E89B00]">
                        TAHAP {item.step}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-mono font-bold ${
                          isMain
                            ? 'bg-[#E89B00] text-[#0B1930]'
                            : 'bg-[#0B1930] text-[#C8D6EA] border border-[#1E3A63]'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <div className="text-xs font-mono text-[#8EA4C4]">{item.date}</div>

                    <h3 className="text-base font-bold text-white leading-snug">
                      {item.title}
                    </h3>

                    <p className="text-xs text-[#C8D6EA] leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-[#1E3A63] flex items-center justify-between text-xs text-[#8EA4C4]">
                    <span>SMKN 1 Soreang</span>
                    <CheckCircle2 className="w-4 h-4 text-[#E89B00]" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* =====================================================================
            7. INFORMASI, FAQ & NARAHUBUNG
           ===================================================================== */}
        <section id="faq" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[#1E3A63]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left: Contact Info */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <span className="text-xs font-mono font-bold tracking-wider text-[#E89B00] uppercase">
                  INFORMASI &amp; NARAHUBUNG
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1">
                  Kontak Resmi Sangga Kerja
                </h2>
                <p className="text-sm text-[#C8D6EA] mt-2 leading-relaxed max-w-md">
                  Pertanyaan terkait teknis perlombaan, pendaftaran, dan administrasi dapat
                  disampaikan langsung kepada narahubung resmi AGP.
                </p>
              </div>

              {/* Official Contacts List */}
              <div className="rounded-2xl bg-[#112340] border border-[#1E3A63] p-6 space-y-4 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#E89B00]">
                  <Phone className="w-4 h-4" />
                  <span>WHATSAPP RESMI SANGGA KERJA</span>
                </div>

                <div className="divide-y divide-[#1E3A63] text-xs">
                  {CONTACT_PERSONS.map((person) => {
                    const cleanNumber = person.phone.replace(/[^0-9]/g, '');
                    const waNumber = cleanNumber.startsWith('0')
                      ? '62' + cleanNumber.slice(1)
                      : cleanNumber;
                    return (
                      <div
                        key={person.name}
                        className="py-3 flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="font-semibold text-white text-sm">{person.name}</div>
                          <div className="text-xs text-[#8EA4C4]">{person.role}</div>
                        </div>

                        <a
                          href={`https://wa.me/${waNumber}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#E89B00] hover:underline"
                        >
                          <span>{person.phone}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Official Location */}
              <div className="rounded-2xl bg-[#112340] border border-[#1E3A63] p-6 text-xs space-y-2 shadow-sm">
                <div className="flex items-center gap-2 font-mono font-bold text-[#E89B00]">
                  <MapPin className="w-4 h-4" />
                  <span>SEKRETARIAT PANITIA</span>
                </div>
                <div className="text-white font-medium text-sm">Kampus SMK Negeri 1 Soreang</div>
                <div className="text-[#C8D6EA]">
                  Jl. Nyalindung No. 1, Kec. Soreang, Kabupaten Bandung, Jawa Barat.
                </div>
              </div>
            </div>

            {/* Right: FAQ Accordion */}
            <div className="lg:col-span-7 space-y-3">
              <div className="mb-2">
                <span className="text-xs font-mono font-bold tracking-wider text-[#E89B00] uppercase">
                  PERTANYAAN UMUM (FAQ)
                </span>
                <h3 className="text-lg font-bold text-white mt-0.5">
                  Hal yang Sering Ditanyakan Peserta
                </h3>
              </div>

              {FAQ_DATA.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={idx}
                    className={`rounded-2xl border transition-colors ${
                      isOpen
                        ? 'bg-[#162E52] border-[#E89B00]/60 shadow-sm'
                        : 'bg-[#112340] border-[#1E3A63] hover:border-[#25487A]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                    >
                      <span className="text-sm font-bold text-white">{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#E89B00] shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: EASE_AWWWARDS }}
                          className="overflow-hidden"
                        >
                          <p className="px-5 pb-4 pt-1 text-xs sm:text-sm text-[#C8D6EA] leading-relaxed border-t border-[#1E3A63]">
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
        </section>
      </main>

      {/* =====================================================================
          8. FOOTER
         ===================================================================== */}
      <footer className="border-t border-[#1E3A63] bg-[#071121] pt-12 pb-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Bottom Navigation & Brand Bar */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-[#1E3A63] text-xs">
            <div className="flex items-center gap-3">
              <img
                src="/images/agp-iv-2027-logo.png"
                alt="Logo Resmi AGP IV 2027"
                className="h-9 w-auto object-contain shrink-0"
              />
              <div>
                <span className="font-bold text-white tracking-wider uppercase">
                  AGP IV 2027
                </span>
                <span className="text-[#8EA4C4] ml-2">
                  Basis SMK Negeri 1 Soreang, Kab. Bandung
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[#C8D6EA]">
              <button
                type="button"
                onClick={() => scrollToSection('home')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Beranda
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('portal')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Akses Portal
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('kategori')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Periode Lomba
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('timeline')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Jadwal Agenda
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('faq')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                FAQ &amp; Kontak
              </button>
              <a
                href={JUKLAK_PDF_URL}
                download={JUKLAK_DOWNLOAD_NAME}
                className="text-[#E89B00] hover:underline font-semibold"
              >
                Unduh Juklak PDF
              </a>
            </div>
          </div>

          {/* Copyright & Disclaimer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8EA4C4]">
            <div>
              © Sangga Kerja Lomba Aktivitas Gerakan Pramuka (AGP) Ambalan Ki Hajar Dewantara
              &amp; R.A. Kartini SMKN 1 Soreang.
            </div>
            <div>Hak Cipta Dilindungi Undang-Undang.</div>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}
