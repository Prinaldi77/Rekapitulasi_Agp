'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { generateSkPdf, printMateriLombaRecapPDF } from '@/lib/pdf';
import { SchoolLevel } from '@/lib/dynamicStore';
import { fetchLeaderboardFromApi } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui';
import Link from 'next/link';
import {
  Lock,
  Unlock,
  Download,
  Trophy,
  Eye,
  Radio,
  Award,
  Medal,
  Crown,
  Target,
  FolderKanban,
  ChevronRight,
  Clock,
  Tent,
} from 'lucide-react';

function getOfficialLkbbTier(rank: number): { title: string; pillClass: string } {
  if (rank === 1)
    return {
      title: 'Juara Utama 1 + Umum',
      pillClass: 'bg-[#E89B00] text-[#0B1930] font-bold border border-[#D48D00]',
    };
  if (rank === 2)
    return {
      title: 'Juara Utama 2',
      pillClass: 'bg-[#0B1930] text-white font-semibold border border-[#0B1930]',
    };
  if (rank === 3)
    return {
      title: 'Juara Utama 3',
      pillClass: 'bg-[#09540C] text-white font-semibold border border-[#09540C]',
    };
  if (rank <= 6)
    return {
      title: `Juara Harapan ${rank - 3}`,
      pillClass: 'bg-[#FEF3C7] text-[#92400E] font-semibold border border-[#FDE68A]',
    };
  if (rank <= 9)
    return {
      title: `Juara Madya ${rank - 6}`,
      pillClass: 'bg-[#DCFCE7] text-[#09540C] font-semibold border border-[#BBF7D0]',
    };
  if (rank <= 12)
    return {
      title: `Juara Bina ${rank - 9}`,
      pillClass: 'bg-[#E0F2FE] text-[#075985] font-semibold border border-[#BAE6FD]',
    };
  if (rank <= 15)
    return {
      title: `Juara Mula ${rank - 12}`,
      pillClass: 'bg-[#CCFBF1] text-[#115E59] font-semibold border border-[#99F6E4]',
    };
  if (rank <= 18)
    return {
      title: `Juara Purwa ${rank - 15}`,
      pillClass: 'bg-[#F1F5F9] text-[#0B1930] font-semibold border border-[#CBD5E1]',
    };
  if (rank <= 21)
    return {
      title: `Juara Caraka ${rank - 18}`,
      pillClass: 'bg-[#FEE2E2] text-[#991B1B] font-semibold border border-[#FECACA]',
    };
  if (rank <= 24)
    return {
      title: `Juara Wira ${rank - 21}`,
      pillClass: 'bg-[#FFEDD5] text-[#9A3412] font-semibold border border-[#FED7AA]',
    };
  if (rank <= 27)
    return {
      title: `Juara Perintis ${rank - 24}`,
      pillClass: 'bg-[#E2E8F0] text-[#334155] font-semibold border border-[#CBD5E1]',
    };
  return {
    title: `Juara Pejuang ${rank - 27}`,
    pillClass: 'bg-[#F8FAFC] text-[#475569] font-semibold border border-[#E2E8F0]',
  };
}

interface WinnerItem {
  rank: number;
  noTampil: string;
  teamName: string;
  schoolName: string;
  gender: 'PUTERA' | 'PUTERI';
  pbbTotal: number;
  variasiTotal: number;
  dantonTotal: number;
  totalScore: number;
  materiTotal: number;
  khususTotal: number;
  badgeTitle: string;
  badgeBg: string;
  jenjang: SchoolLevel;
  rawItem?: any;
}

interface FeedItem {
  id: string;
  message: string;
  time: string;
  type: 'performing' | 'completed' | 'standby';
}

const TROPHY_BREAKDOWN = [
  { label: 'Jawara & Juara Umum (A/B/C)', count: '25 Piala', accent: true },
  { label: 'LKBB, PBB, Variasi & Danton', count: '107 Piala', accent: false },
  { label: 'Bank Soal, Sem, Morse & Parade', count: '90 Piala', accent: false },
  { label: 'Fashion Show, Foto, Bersih & Tergiat', count: '107 Piala', accent: false },
];

export default function WinnerAnnouncementPage() {
  const [user, setUser] = useState<any>(null);
  const [isPublished, setIsPublished] = useState(false);
  const [selectedJenjang, setSelectedJenjang] = useState<SchoolLevel>('SMA');
  const [activeCategoryTab, setActiveCategoryTab] = useState<'LKBB' | 'MATERI' | 'KHUSUS'>('LKBB');
  const [winners, setWinners] = useState<WinnerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const getSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const session = data?.session ?? null;
        let currentUser = session?.user ?? null;

        if (!currentUser && typeof window !== 'undefined') {
          const savedDevUser = localStorage.getItem('agp_dev_user');
          if (savedDevUser) {
            try {
              currentUser = JSON.parse(savedDevUser);
            } catch {
              currentUser = null;
            }
          }
        }
        setUser(currentUser);
      } catch (err) {
        console.warn('Live score getSession notice:', err);
      }
    };
    getSession();
  }, []);

  const fetchWinnersAndFeed = async () => {
    try {
      const { data: cat } = await supabase
        .from('categories')
        .select('id, is_published')
        .eq('level', selectedJenjang)
        .limit(1)
        .maybeSingle();

      if (cat) {
        setIsPublished(cat.is_published);

        if (cat.is_published || user) {
          const result = await fetchLeaderboardFromApi(cat.id);
          if (result.success && result.data && result.data.length > 0) {
            const mapped: WinnerItem[] = result.data.map((item: any, idx: number) => {
              const r = item.rank || idx + 1;
              const tier = getOfficialLkbbTier(r);
              return {
                rank: r,
                noTampil: item.participantNo || `P-${r}`,
                teamName: item.teamName || 'Regu Pramuka',
                schoolName: item.schoolName || 'Pangkalan Sekolah',
                gender: (item.gender || 'PUTERA') as 'PUTERA' | 'PUTERI',
                pbbTotal: item.pbbTotal || 0,
                variasiTotal: item.variasiTotal || 0,
                dantonTotal: item.dantonTotal || 0,
                totalScore: item.grandTotal || 0,
                materiTotal: item.materiTotal || 0,
                khususTotal: (item.fashionShow || 0) + (item.administrasi || 0),
                badgeTitle: tier.title,
                badgeBg: tier.pillClass,
                jenjang: selectedJenjang,
                rawItem: item,
              };
            });
            setWinners(mapped);
          } else {
            setWinners([]);
          }
        } else {
          setWinners([]);
        }
      }

      const { data: scheds } = await supabase
        .from('schedules')
        .select('*, participant:participants(*)')
        .order('updated_at', { ascending: false })
        .limit(5);

      if (scheds) {
        const mappedFeed: FeedItem[] = scheds.map((s: any) => {
          let msg = '';
          let type: FeedItem['type'] = 'standby';

          if (s.status === 'NOW PERFORMING' || s.status === 'PERFORMING') {
            msg = `Regu ${s.participant?.team_name || 'Peserta'} sedang tampil di arena utama.`;
            type = 'performing';
          } else if (s.status === 'COMPLETED') {
            msg = `Regu ${s.participant?.team_name || 'Peserta'} telah menyelesaikan penampilan.`;
            type = 'completed';
          } else {
            msg = `Regu ${s.participant?.team_name || 'Peserta'} bersiap di area siaga.`;
            type = 'standby';
          }

          return {
            id: s.id,
            message: msg,
            time: 'Baru saja',
            type,
          };
        });
        setFeed(mappedFeed);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWinnersAndFeed();
    const interval = setInterval(() => {
      fetchWinnersAndFeed();
    }, 5000);
    return () => clearInterval(interval);
  }, [selectedJenjang, user]);

  const currentWinners = [...winners]
    .sort((a, b) => {
      if (activeCategoryTab === 'MATERI') return b.materiTotal - a.materiTotal;
      if (activeCategoryTab === 'KHUSUS') return b.khususTotal - a.khususTotal;
      return b.totalScore - a.totalScore;
    })
    .map((w, idx) => {
      const r = idx + 1;
      const tier = getOfficialLkbbTier(r);
      return {
        ...w,
        rank: r,
        badgeTitle: activeCategoryTab === 'LKBB' ? tier.title : `Juara ${r}`,
        badgeBg: tier.pillClass,
      };
    });

  const getDisplayedScore = (w: WinnerItem) => {
    if (activeCategoryTab === 'MATERI') return w.materiTotal;
    if (activeCategoryTab === 'KHUSUS') return w.khususTotal;
    return w.totalScore;
  };

  const categoryTitle = `LKBB RESMI AGP IV 2027 SMKN 1 SOREANG (JENJANG ${selectedJenjang})`;

  const handleDownloadPdf = () => {
    if (activeCategoryTab === 'MATERI') {
      printMateriLombaRecapPDF(
        selectedJenjang,
        currentWinners.map((w) => ({
          noTampil: w.noTampil,
          teamName: w.teamName,
          schoolName: w.schoolName,
          gender: w.gender,
          bankSoal: w.rawItem?.bankSoal ?? null,
          semaphore: w.rawItem?.semaphore ?? null,
          morse: w.rawItem?.morse ?? null,
          miniPionering: w.rawItem?.miniPionering ?? null,
          kebersihan: w.rawItem?.kebersihan ?? null,
          materiTotal: w.materiTotal,
        }))
      );
      return;
    }

    generateSkPdf(
      categoryTitle,
      currentWinners.map((w) => ({
        rank: w.rank,
        noTampil: w.noTampil,
        teamName: w.teamName,
        schoolName: w.schoolName,
        juri1Score: w.pbbTotal,
        juri2Score: w.variasiTotal,
        juri3Score: w.dantonTotal,
        totalScore: getDisplayedScore(w),
      }))
    );
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header Section */}
      <div className="pb-6 border-b border-[#1E3A63] flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold text-[#E89B00]">
            {isPublished
              ? 'Hasil Resmi Terverifikasi Dewan Juri AGP IV 2027'
              : 'Rekapitulasi Resmi AGP IV 2027 (Menunggu Publikasi)'}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
            Pengumuman Juara &amp; Klasemen Resmi
          </h1>
          <p className="text-sm text-[#C8D6EA] leading-relaxed">
            Daftar pemenang terverifikasi Dewan Juri AGP IV 2027 SMKN 1 Soreang (total 329 piala
            bergilir dan piala tetap) beserta unduhan Surat Keputusan (SK) Penetapan Juara.
          </p>
        </div>

        {/* Publication Status & Download PDF */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <span
            className={`px-4 py-2 rounded-lg text-xs font-semibold border flex items-center gap-2 ${
              isPublished
                ? 'bg-[#09540C] text-white border-[#09540C]'
                : 'bg-[#071121] text-[#E89B00] border-[#1E3A63]'
            }`}
          >
            {isPublished ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            <span>{isPublished ? 'Hasil Dipublikasikan' : 'Belum Dipublikasikan'}</span>
          </span>

          {isPublished && (
            <Button
              onClick={handleDownloadPdf}
              variant="primary"
              size="sm"
              className="gap-2 rounded-lg"
              disabled={currentWinners.length === 0}
            >
              <Download className="w-4 h-4" />
              <span>Unduh SK Juara (PDF)</span>
            </Button>
          )}
        </div>
      </div>

      {/* Filter Jenjang & Category Switcher */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div
          role="tablist"
          aria-label="Pilih Golongan Jenjang"
          className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-[#071121] border border-[#1E3A63]"
        >
          {(['SD', 'SMP', 'SMA'] as const).map((lvl) => {
            const active = selectedJenjang === lvl;
            const golLabel =
              lvl === 'SD'
                ? 'Golongan A (SD/MI)'
                : lvl === 'SMP'
                ? 'Golongan B (SMP/MTs)'
                : 'Golongan C (SMA/SMK/MA)';
            return (
              <button
                key={lvl}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedJenjang(lvl)}
                className={`px-4 py-2 rounded-md text-xs font-semibold transition-all active:scale-[0.97] cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#E89B00] text-[#0B1930] font-bold'
                    : 'text-[#C8D6EA] hover:text-white'
                }`}
              >
                {golLabel}
              </button>
            );
          })}
        </div>

        <div
          role="tablist"
          aria-label="Pilih Kategori Lomba"
          className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-[#071121] border border-[#1E3A63]"
        >
          {[
            { key: 'LKBB', label: 'LKBB Utama', icon: Target },
            { key: 'MATERI', label: 'Materi & Parade Semaphore', icon: Award },
            { key: 'KHUSUS', label: 'Fashion Show & Foto', icon: FolderKanban },
          ].map((tab) => {
            const IconComp = tab.icon;
            const active = activeCategoryTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategoryTab(tab.key as any)}
                className={`px-4 py-2 rounded-md text-xs font-semibold transition-all active:scale-[0.97] flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#E89B00] text-[#0B1930] font-bold'
                    : 'text-[#C8D6EA] hover:text-white'
                }`}
              >
                <IconComp className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* UNPUBLISHED PUBLIC STATE: High-Contrast Light Editorial Notice Board */}
      {!isPublished && !user ? (
        <section
          aria-label="Status Publikasi Pengumuman Juara"
          className="rounded-xl bg-white text-[#0B1930] border border-[#DCE3EE] overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-sm"
        >
          {/* Left Editorial Notice Column */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#FFFBEB] border border-[#FDE68A] text-xs font-semibold text-[#92400E]">
                <Lock className="w-3.5 h-3.5 text-[#D97706]" />
                <span>Status Pengumuman Jenjang {selectedJenjang}</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1930] tracking-tight leading-tight">
                Rekapitulasi Nilai Sedang Diverifikasi Dewan Juri
              </h2>

              <p className="text-sm text-[#334155] leading-relaxed">
                Seluruh akumulasi nilai jenjang{' '}
                <strong className="text-[#0B1930]">{selectedJenjang}</strong> masih berada dalam
                tahap pemeriksaan oleh Dewan Juri dan Tim Rekapitulasi. Klasemen resmi serta
                unduhan PDF Surat Keputusan (SK) Penetapan Juara akan dibuka serentak pada sesi
                pengumuman pemenang di arena utama.
              </p>

              {/* Action links to other live public pages */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/schedule"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B1930] hover:bg-[#162E52] text-white text-xs font-semibold transition-all active:scale-[0.97]"
                >
                  <Clock className="w-3.5 h-3.5 text-[#E89B00]" />
                  <span>Pantau Urutan Tampil Arena</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/barack"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#F6F7FA] hover:bg-[#E2E8F0] text-[#0B1930] border border-[#CBD5E1] text-xs font-semibold transition-all active:scale-[0.97]"
                >
                  <Tent className="w-3.5 h-3.5 text-[#09540C]" />
                  <span>Cek Lokasi Barak</span>
                </Link>
              </div>
            </div>

            {/* Clean 329-Trophy Breakdown Ledger */}
            <dl className="pt-5 border-t border-[#E2E8F0] grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <dt className="text-[#64748B]">Jawara &amp; Umum</dt>
                <dd className="text-base font-extrabold font-mono tabular-nums text-[#D97706] mt-0.5">
                  25 Piala
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">LKBB &amp; Danton</dt>
                <dd className="text-base font-extrabold font-mono tabular-nums text-[#0B1930] mt-0.5">
                  107 Piala
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Materi &amp; Parade</dt>
                <dd className="text-base font-extrabold font-mono tabular-nums text-[#0B1930] mt-0.5">
                  90 Piala
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Fashion &amp; Khusus</dt>
                <dd className="text-base font-extrabold font-mono tabular-nums text-[#0B1930] mt-0.5">
                  107 Piala
                </dd>
              </div>
            </dl>
          </div>

          {/* Right Brand Panel (Opsi B: Identitas Resmi AGP IV 2027 Berpita 3 Warna) */}
          <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-[#0B1930] text-white p-6 sm:p-8 flex flex-col justify-between overflow-hidden border-t lg:border-t-0 lg:border-l border-[#E2E8F0]">
            {/* Tri-Color Sweeping Corner Ribbon */}
            <svg
              aria-hidden="true"
              viewBox="0 0 260 160"
              fill="none"
              className="pointer-events-none select-none absolute top-0 right-0 w-44 sm:w-52 h-auto opacity-90"
            >
              <path d="M55 0 C130 28, 192 78, 260 142 L260 112 C202 58, 146 18, 86 0 Z" fill="#09540C" />
              <path d="M98 0 C162 22, 212 62, 260 112 L260 80 C216 42, 174 14, 130 0 Z" fill="#D61A13" />
              <path d="M142 0 C192 18, 228 48, 260 80 L260 54 C230 30, 198 10, 164 0 Z" fill="#E89B00" />
            </svg>

            {/* Subtle Maung Silhouette Watermark */}
            <img
              src="/images/agp-iv-2027-mark-white.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none select-none absolute -bottom-10 -right-8 w-52 h-auto opacity-[0.06]"
            />

            <div className="relative z-10 flex items-center gap-3">
              <img
                src="/images/agp-iv-2027-logo.png"
                alt="Logo Resmi AGP IV 2027"
                className="h-12 w-auto object-contain shrink-0"
              />
            </div>

            <div className="relative z-10 space-y-2 my-6">
              <span className="text-xs font-semibold text-[#E89B00]">
                Jawa Barat Open 2027 &middot; Juklak Resmi
              </span>
              <div className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums text-white tracking-tight">
                329 PIALA
              </div>
              <p className="text-xs sm:text-sm text-[#D3DFEE] leading-relaxed max-w-sm">
                Kejuaraan resmi terverifikasi Dewan Juri dan Sangga Kerja AGP IV SMKN 1 Soreang
                untuk golongan SD/MI, SMP/MTs, dan SMA/SMK/MA.
              </p>
            </div>

            <div className="relative z-10 pt-4 border-t border-[#1E3A63] flex flex-wrap items-center justify-between gap-2 text-xs text-[#A9BEDB]">
              <span>SMK Negeri 1 Soreang</span>
              <span className="font-semibold text-[#E89B00]">03 &amp; 04 April 2027</span>
            </div>
          </div>
        </section>
      ) : (
        /* PUBLISHED OR COMMITTEE PREVIEW */
        <AnimatePresence mode="wait">
          <motion.div
            key={`${selectedJenjang}-${activeCategoryTab}`}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
          {/* Committee Preview Notice */}
          {!isPublished && user && (
            <div className="lg:col-span-12 px-5 py-4 rounded-xl bg-[#FFFBEB] border border-[#F59E0B] text-[#0B1930] text-xs flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Eye className="w-4 h-4 text-[#B45309] shrink-0" />
                <span className="leading-relaxed">
                  <strong className="text-[#92400E]">Mode Pratinjau Panitia:</strong> Halaman ini
                  masih terkunci bagi pengunjung umum sampai Grand Master mengaktifkan publikasi
                  resmi.
                </span>
              </div>
              <Link href="/admin/leaderboard">
                <Button variant="primary" size="sm">
                  Kelola Publikasi di Master Rekap
                </Button>
              </Link>
            </div>
          )}

          {/* Left 8 Cols: Sunlight-Readable Light Scoreboard */}
          <div className="lg:col-span-8">
            <section
              aria-label="Klasemen Resmi"
              className="rounded-xl bg-white text-[#0B1930] border border-[#DCE3EE] overflow-hidden shadow-sm"
            >
              {/* Board Header */}
              <div className="bg-[#F6F7FA] border-b border-[#E2E8F0] px-5 sm:px-6 py-4 flex justify-between items-center gap-3 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <Trophy className="w-4 h-4 text-[#D97706]" />
                  <h2 className="text-sm sm:text-base font-bold text-[#0B1930]">
                    {isPublished
                      ? `Klasemen Akhir Juara (${selectedJenjang})`
                      : `Klasemen Sementara (${selectedJenjang})`}
                  </h2>
                </div>
                <span
                  className={`px-3 py-1 rounded-md text-xs font-semibold ${
                    isPublished
                      ? 'bg-[#DCFCE7] text-[#09540C] border border-[#BBF7D0]'
                      : 'bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]'
                  }`}
                >
                  {isPublished ? 'Terverifikasi Resmi' : 'Pratinjau Panitia'}
                </span>
              </div>

              {loading ? (
                <div className="p-6 space-y-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-16 rounded-lg bg-[#F1F5F9] animate-pulse" />
                  ))}
                </div>
              ) : currentWinners.length === 0 ? (
                <div className="px-6 py-16 text-center max-w-md mx-auto">
                  <div className="w-12 h-12 rounded-xl bg-[#F6F7FA] border border-[#E2E8F0] flex items-center justify-center mx-auto mb-4 text-[#0B1930]">
                    <Trophy className="w-5 h-5 text-[#D97706]" />
                  </div>
                  <h3 className="text-base font-bold text-[#0B1930]">Belum Ada Data Nilai</h3>
                  <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">
                    Belum ada rekapitulasi nilai juri yang tercatat untuk jenjang {selectedJenjang}{' '}
                    pada kategori ini.
                  </p>
                </div>
              ) : (
                <div>
                  {/* Top 3 Championship Podium Strip */}
                  {currentWinners.length >= 3 && (
                    <div className="p-5 sm:p-6 bg-[#F8FAFC] border-b border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                      {/* 2nd Place */}
                      <div className="p-4 rounded-xl bg-white border border-[#CBD5E1] flex flex-col items-center text-center order-2 sm:order-1">
                        <Medal className="w-5 h-5 text-[#475569] mb-1.5" />
                        <span className="text-xs font-semibold text-[#475569]">
                          {currentWinners[1]?.badgeTitle || 'Juara 2'}
                        </span>
                        <div className="font-bold text-sm text-[#0B1930] truncate max-w-full mt-1">
                          {currentWinners[1]?.teamName}
                        </div>
                        <div className="text-xs text-[#64748B] truncate max-w-full mb-3">
                          {currentWinners[1]?.schoolName}
                        </div>
                        <span className="px-3 py-1 rounded-md bg-[#F1F5F9] tabular-nums text-xs font-bold text-[#0B1930] border border-[#CBD5E1]">
                          {getDisplayedScore(currentWinners[1])} poin
                        </span>
                      </div>

                      {/* 1st Place */}
                      <div className="p-5 rounded-xl bg-white border-2 border-[#E89B00] flex flex-col items-center text-center order-1 sm:order-2 shadow-sm">
                        <Crown className="w-7 h-7 text-[#D97706] mb-1.5" />
                        <span className="text-xs font-bold text-[#B45309]">
                          {currentWinners[0]?.badgeTitle || 'Juara Utama 1'}
                        </span>
                        <div className="font-extrabold text-base text-[#0B1930] truncate max-w-full mt-1">
                          {currentWinners[0]?.teamName}
                        </div>
                        <div className="text-xs text-[#475569] truncate max-w-full mb-3">
                          {currentWinners[0]?.schoolName}
                        </div>
                        <span className="px-3.5 py-1.5 rounded-md bg-[#E89B00] tabular-nums text-xs font-extrabold text-[#0B1930]">
                          {getDisplayedScore(currentWinners[0])} poin
                        </span>
                      </div>

                      {/* 3rd Place */}
                      <div className="p-4 rounded-xl bg-white border border-[#CBD5E1] flex flex-col items-center text-center order-3">
                        <Award className="w-5 h-5 text-[#09540C] mb-1.5" />
                        <span className="text-xs font-semibold text-[#09540C]">
                          {currentWinners[2]?.badgeTitle || 'Juara 3'}
                        </span>
                        <div className="font-bold text-sm text-[#0B1930] truncate max-w-full mt-1">
                          {currentWinners[2]?.teamName}
                        </div>
                        <div className="text-xs text-[#64748B] truncate max-w-full mb-3">
                          {currentWinners[2]?.schoolName}
                        </div>
                        <span className="px-3 py-1 rounded-md bg-[#F1F5F9] tabular-nums text-xs font-bold text-[#0B1930] border border-[#CBD5E1]">
                          {getDisplayedScore(currentWinners[2])} poin
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Full Rankings Ledger */}
                  <div className="divide-y divide-[#E2E8F0]">
                    {currentWinners.map((winner) => (
                      <div
                        key={winner.noTampil}
                        className={`px-4 sm:px-6 py-4 flex items-center justify-between gap-4 transition-colors ${
                          winner.rank === 1 ? 'bg-[#FFFBEB]' : 'hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-lg flex items-center justify-center font-mono tabular-nums font-extrabold text-sm shrink-0 ${
                              winner.rank === 1
                                ? 'bg-[#E89B00] text-[#0B1930]'
                                : winner.rank === 2 || winner.rank === 3
                                ? 'bg-[#0B1930] text-white'
                                : 'bg-[#F1F5F9] text-[#334155] border border-[#CBD5E1]'
                            }`}
                          >
                            #{winner.rank}
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-sm sm:text-base font-bold text-[#0B1930] truncate">
                                {winner.teamName}
                              </h3>
                              <span className="text-xs tabular-nums px-2 py-0.5 rounded bg-[#F1F5F9] text-[#0B1930] border border-[#CBD5E1] font-semibold">
                                {winner.noTampil}
                              </span>
                              <span
                                className={`text-xs px-2.5 py-0.5 rounded-md ${winner.badgeBg}`}
                              >
                                {winner.badgeTitle}
                              </span>
                            </div>

                            <p className="text-xs text-[#475569] truncate mt-0.5">
                              {winner.schoolName}
                            </p>

                            {activeCategoryTab === 'LKBB' && (
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[#64748B] mt-1">
                                <span>
                                  PBB:{' '}
                                  <strong className="font-mono tabular-nums text-[#0B1930]">
                                    {winner.pbbTotal}
                                  </strong>
                                </span>
                                <span aria-hidden="true">&middot;</span>
                                <span>
                                  Vafor:{' '}
                                  <strong className="font-mono tabular-nums text-[#0B1930]">
                                    {winner.variasiTotal}
                                  </strong>
                                </span>
                                <span aria-hidden="true">&middot;</span>
                                <span>
                                  Danton:{' '}
                                  <strong className="font-mono tabular-nums text-[#0B1930]">
                                    {winner.dantonTotal}
                                  </strong>
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-lg font-extrabold font-mono tabular-nums text-[#0B1930]">
                            {getDisplayedScore(winner)}
                          </div>
                          <div className="text-xs font-semibold text-[#64748B]">Total Skor</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Right 4 Cols: 329 Piala Breakdown & Arena Activity */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-xl bg-white text-[#0B1930] border border-[#DCE3EE] overflow-hidden shadow-sm">
              {/* Compact Deep Navy Header Banner (Tanpa Foto) */}
              <div className="bg-[#071121] text-white px-5 py-5 relative overflow-hidden border-b border-[#E2E8F0]">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 80"
                  fill="none"
                  className="pointer-events-none select-none absolute top-0 right-0 w-28 h-auto opacity-90"
                >
                  <path d="M40 0 C95 16, 138 45, 180 80 L180 62 C140 32, 102 10, 66 0 Z" fill="#09540C" />
                  <path d="M72 0 C114 14, 150 36, 180 62 L180 42 C152 22, 122 8, 94 0 Z" fill="#D61A13" />
                  <path d="M104 0 C134 10, 158 26, 180 42 L180 26 C160 14, 138 5, 118 0 Z" fill="#E89B00" />
                </svg>
                <span className="text-xs font-semibold text-[#E89B00] relative z-10">
                  Juklak Resmi AGP IV 2027
                </span>
                <div className="text-base font-extrabold text-white relative z-10 mt-0.5">
                  Rincian 329 Piala Kejuaraan
                </div>
              </div>

              <div className="p-5 space-y-5">
                {/* 329 Piala Structure */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-[#0B1930]">
                      Struktur 329 Piala AGP IV
                    </h3>
                    <span className="text-xs font-semibold text-[#09540C]">Juklak Resmi</span>
                  </div>

                  <dl className="divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0] text-xs">
                    {TROPHY_BREAKDOWN.map((row) => (
                      <div key={row.label} className="py-2.5 flex justify-between items-center gap-2">
                        <dt className="text-[#475569]">{row.label}</dt>
                        <dd
                          className={`font-mono tabular-nums font-bold shrink-0 ${
                            row.accent ? 'text-[#D97706]' : 'text-[#0B1930]'
                          }`}
                        >
                          {row.count}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {/* Live Arena Activity Feed */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Radio className="w-4 h-4 text-[#D97706]" />
                    <h3 className="text-sm font-bold text-[#0B1930]">Aktivitas Arena Terbaru</h3>
                  </div>

                  {feed.length === 0 ? (
                    <p className="text-xs text-[#64748B]">Belum ada pembaruan aktivitas arena.</p>
                  ) : (
                    <ul className="divide-y divide-[#E2E8F0] border-t border-[#E2E8F0]">
                      {feed.map((item) => (
                        <li key={item.id} className="py-2.5 flex items-start gap-2.5 text-xs">
                          <span
                            className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                              item.type === 'performing'
                                ? 'bg-[#09540C]'
                                : item.type === 'completed'
                                ? 'bg-[#0B1930]'
                                : 'bg-[#E89B00]'
                            }`}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="text-[#0B1930] leading-relaxed">{item.message}</p>
                            <span className="text-xs text-[#64748B] block mt-0.5">
                              {item.time}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </aside>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
