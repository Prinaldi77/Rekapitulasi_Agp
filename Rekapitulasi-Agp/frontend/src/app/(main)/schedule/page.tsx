'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { DynamicScheduleItem, SchoolLevel, getStoredSchedules } from '@/lib/dynamicStore';
import { fetchSchedulesFromApi } from '@/lib/api';
import { LiveClock, PerformanceTimer, Skeleton } from '@/components/ui';
import { Clock, Search, Hourglass } from 'lucide-react';

interface ExtendedScheduleItem extends DynamicScheduleItem {
  updatedAt?: string;
}

const LEVEL_TABS: { key: 'ALL' | SchoolLevel; label: string }[] = [
  { key: 'ALL', label: 'Semua Jenjang' },
  { key: 'SD', label: 'SD/MI' },
  { key: 'SMP', label: 'SMP/MTs' },
  { key: 'SMA', label: 'SMA/SMK/MA' },
];

export default function PublicSchedulePage() {
  const [scheduleList, setScheduleList] = useState<ExtendedScheduleItem[]>([]);
  const [selectedJenjang, setSelectedJenjang] = useState<'ALL' | SchoolLevel>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const shouldReduceMotion = useReducedMotion();

  const loadSchedules = async () => {
    try {
      const result = await fetchSchedulesFromApi();
      if (result.success && result.data && result.data.length > 0) {
        const mapped: ExtendedScheduleItem[] = result.data.map((item: Record<string, unknown>) => {
          const participant = item.participant as Record<string, unknown> | undefined;
          const category = participant?.category as Record<string, unknown> | undefined;
          return {
            id: String(item.id || ''),
            noTampil: Number(participant?.show_number || item.no_tampil || 1),
            participantNo: String(participant?.participant_no || item.participant_no || ''),
            teamName: String(participant?.team_name || item.team_name || ''),
            schoolName: String(participant?.school_name || item.school_name || ''),
            category: String(participant?.category_id || 'LKBB PRAMUKA'),
            jenjang: (category?.level || item.jenjang || 'SMA') as SchoolLevel,
            timeSlot: String(item.time_slot || '08:00 - 08:08'),
            status: (item.status || 'WAITING') as DynamicScheduleItem['status'],
            updatedAt: String(item.updated_at || new Date().toISOString()),
          };
        });
        setScheduleList(mapped);
      } else {
        setScheduleList(getStoredSchedules());
      }
    } catch {
      setScheduleList(getStoredSchedules());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setNowMs(Date.now());
    loadSchedules();
    const interval = setInterval(() => {
      setNowMs(Date.now());
      loadSchedules();
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const filteredSchedule = scheduleList.filter((item) => {
    const matchJenjang = selectedJenjang === 'ALL' || item.jenjang === selectedJenjang;
    const q = searchQuery.trim().toLowerCase();
    const matchQuery =
      !q ||
      item.teamName.toLowerCase().includes(q) ||
      item.schoolName.toLowerCase().includes(q) ||
      String(item.noTampil).includes(q) ||
      item.participantNo.toLowerCase().includes(q);
    return matchJenjang && matchQuery;
  });

  const performingItem = scheduleList.find((s) => s.status === 'NOW PERFORMING');
  const nextItem = scheduleList.find((s) => s.status === 'NEXT' || s.status === 'STANDBY');

  let dynamicRemainingSeconds = 480;
  if (performingItem && performingItem.updatedAt) {
    const updatedTime = new Date(performingItem.updatedAt).getTime();
    const elapsedSeconds = Math.max(0, Math.floor((nowMs - updatedTime) / 1000));
    dynamicRemainingSeconds = Math.max(0, 480 - elapsedSeconds);
  }

  const renderStatusPill = (status: DynamicScheduleItem['status']) => {
    switch (status) {
      case 'NOW PERFORMING':
        return (
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold bg-[#E89B00] text-[#0B1930]">
            <span className="w-2 h-2 rounded-full bg-[#D61A13] animate-pulse" aria-hidden="true" />
            Sedang Tampil
          </span>
        );
      case 'STANDBY':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold bg-[#09540C]/12 text-[#09540C]">
            <Hourglass className="w-3.5 h-3.5" />
            Daerah Persiapan (DP)
          </span>
        );
      case 'NEXT':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-md text-xs font-bold bg-[#0B1930]/10 text-[#0B1930]">
            Giliran Berikutnya
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-md text-xs font-semibold bg-[#E2E8F0] text-[#475569]">
            Selesai Tampil
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium bg-[#F1F5F9] text-[#475569]">
            <Clock className="w-3.5 h-3.5" />
            Menunggu Giliran
          </span>
        );
    }
  };

  return (
    <div className="space-y-8 max-w-[1320px] mx-auto">
      {/* 1. CHAMPIONSHIP ARENA HEADER */}
      <section className="relative pb-7 border-b border-[#1E3A63] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs sm:text-sm font-semibold text-[#E89B00]">
            03 &amp; 04 April 2027 &middot; Lapangan Utama SMKN 1 Soreang &middot; Kavling 20 &times; 12 m
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
            Jadwal &amp; Urutan Tampil Arena
          </h1>
          <p className="text-sm text-[#D3DFEE] leading-relaxed">
            Pantau regu yang sedang tampil di lapangan utama (16 orang per basis termasuk Danton,
            batas durasi 8 menit) beserta antrean siaga di Daerah Persiapan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <LiveClock />
          <PerformanceTimer
            key={performingItem?.id || 'timer'}
            initialSeconds={dynamicRemainingSeconds}
            isRunning={!!performingItem}
          />
        </div>
      </section>

      {/* 2. LIVE ARENA SPOTLIGHT BOARD (ALWAYS VISIBLE) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 8 Cols: Active Arena Stage */}
        <div
          className={`lg:col-span-8 rounded-xl bg-[#071121] border border-[#1E3A63] border-t-4 ${
            performingItem ? 'border-t-[#E89B00]' : 'border-t-[#2B4C7E]'
          } p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6`}
        >
          {performingItem ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={performingItem.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-6"
              >
                <div className="flex items-start sm:items-center gap-5">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-[#E89B00] text-[#0B1930] flex flex-col items-center justify-center shrink-0">
                    <span className="text-[11px] font-bold">Urut</span>
                    <span className="font-mono tabular-nums text-3xl sm:text-4xl font-black leading-none">
                      {performingItem.noTampil}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-2 text-xs font-bold text-[#E89B00]">
                      <span
                        className="w-2 h-2 rounded-full bg-[#D61A13] animate-pulse"
                        aria-hidden="true"
                      />
                      <span>Sedang Tampil di Lapangan Utama</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
                      {performingItem.teamName}
                    </h2>
                    <p className="text-sm text-[#C8D6EA]">{performingItem.schoolName}</p>
                  </div>
                </div>

                <div className="sm:text-right space-y-1 shrink-0 border-t sm:border-t-0 border-[#1E3A63] pt-4 sm:pt-0">
                  <div className="text-xs font-bold text-white">
                    Jenjang {performingItem.jenjang}
                    {performingItem.participantNo ? ` · ${performingItem.participantNo}` : ''}
                  </div>
                  <div className="text-xs text-[#A9BEDB]">
                    Slot Waktu:{' '}
                    <strong className="font-mono tabular-nums text-[#E89B00]">
                      {performingItem.timeSlot}
                    </strong>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[#E89B00]">Status Lapangan Utama</div>
              <h2 className="text-lg sm:text-xl font-bold text-white">
                Menunggu Pemanggilan Regu Pertama
              </h2>
              <p className="text-xs sm:text-sm text-[#A9BEDB] leading-relaxed max-w-xl">
                Nama regu yang sedang tampil dan hitung mundur 8 menit arena akan muncul otomatis
                di sini begitu Operator Lapangan memulai giliran tampil.
              </p>
            </div>
          )}
        </div>

        {/* Right 4 Cols: Daerah Persiapan (DP) */}
        <div className="lg:col-span-4 rounded-xl bg-[#112340] border border-[#1E3A63] border-t-4 border-t-[#09540C] p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#4ADE80]">Daerah Persiapan (DP)</span>
            <span className="text-xs text-[#A9BEDB]">Giliran Berikutnya</span>
          </div>

          {nextItem ? (
            <div className="space-y-3">
              <div>
                <h3 className="text-lg font-bold text-white leading-snug">{nextItem.teamName}</h3>
                <p className="text-xs text-[#C8D6EA] mt-0.5">{nextItem.schoolName}</p>
              </div>
              <div className="pt-3 border-t border-[#1E3A63] flex items-center justify-between text-xs">
                <span className="font-mono tabular-nums font-bold text-[#E89B00]">
                  No. Urut #{nextItem.noTampil}
                </span>
                <span className="font-mono tabular-nums text-white font-semibold">
                  {nextItem.timeSlot}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#C8D6EA] leading-relaxed">
              Belum ada regu yang dipanggil ke Daerah Persiapan. Regu wajib bersiap 5 menit
              sebelum jadwal tampil.
            </p>
          )}
        </div>
      </section>

      {/* 3. HIGH-CONTRAST LIGHT EDITORIAL SCHEDULE BOARD (SUNLIGHT-READABLE OUTDOORS) */}
      <section className="rounded-xl bg-[#F6F7FA] text-[#0B1930] border border-[#D8E1EE] overflow-hidden shadow-lg">
        {/* Toolbar: Level Filters + Search */}
        <div className="bg-white px-5 py-4 sm:px-7 sm:py-5 border-b border-[#E2E8F0] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {LEVEL_TABS.map((tab) => {
              const count =
                tab.key === 'ALL'
                  ? scheduleList.length
                  : scheduleList.filter((s) => s.jenjang === tab.key).length;
              const active = selectedJenjang === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setSelectedJenjang(tab.key)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all active:scale-[0.97] cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0B1930] text-white font-bold'
                      : 'bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0] hover:text-[#0B1930]'
                  }`}
                >
                  {tab.label} <span className="font-mono tabular-nums ml-1 opacity-80">({count})</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-80 shrink-0">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari regu, pangkalan, no urut..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#F8FAFC] border border-[#CBD5E1] focus:border-[#0B1930] focus:bg-white outline-none text-sm text-[#0B1930] placeholder-[#64748B] transition-colors"
            />
          </div>
        </div>

        {/* Schedule Table / Ledger */}
        {loading ? (
          <div className="p-6 space-y-3 bg-white">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-16 w-full rounded-lg bg-[#E2E8F0]" />
            ))}
          </div>
        ) : filteredSchedule.length === 0 ? (
          <div className="bg-white px-6 py-14 text-center space-y-3">
            <h3 className="text-lg font-bold text-[#0B1930]">Jadwal Tampil Belum Tersedia</h3>
            <p className="text-sm text-[#475569] max-w-md mx-auto leading-relaxed">
              {searchQuery || selectedJenjang !== 'ALL'
                ? 'Tidak ada peserta yang cocok dengan kata kunci atau jenjang yang dipilih.'
                : 'Daftar urutan tampil akan muncul otomatis di sini setelah Operator Lapangan mengunggah hasil undian nomor urut Jumpa Teknik.'}
            </p>
            {(searchQuery || selectedJenjang !== 'ALL') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedJenjang('ALL');
                }}
                className="inline-flex items-center px-4 py-2 rounded-lg bg-[#0B1930] text-white text-xs font-bold hover:bg-[#162E52] transition-all active:scale-[0.97] cursor-pointer"
              >
                Tampilkan Semua Jenjang
              </button>
            )}
          </div>
        ) : (
          <div className="bg-white overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-bold text-[#475569]">
                  <th className="py-3.5 px-5 sm:px-7 w-24">No. Urut</th>
                  <th className="py-3.5 px-4">Regu &amp; Pangkalan</th>
                  <th className="py-3.5 px-4 w-32">Jenjang</th>
                  <th className="py-3.5 px-4 w-40">Slot Waktu</th>
                  <th className="py-3.5 px-5 sm:px-7 w-52 text-right">Status Arena</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-sm">
                {filteredSchedule.map((item) => {
                  const isPerforming = item.status === 'NOW PERFORMING';
                  return (
                    <tr
                      key={item.id}
                      className={`transition-colors ${
                        isPerforming
                          ? 'bg-[#FFF9EB]'
                          : 'hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <td className="py-4 px-5 sm:px-7">
                        <span
                          className={`inline-flex items-center justify-center w-10 h-10 rounded-lg font-mono tabular-nums font-extrabold text-sm ${
                            isPerforming
                              ? 'bg-[#E89B00] text-[#0B1930]'
                              : 'bg-[#0B1930] text-white'
                          }`}
                        >
                          {String(item.noTampil).padStart(2, '0')}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-bold text-[#0B1930]">{item.teamName}</div>
                        <div className="text-xs text-[#475569] mt-0.5">
                          {item.schoolName}
                          {item.participantNo ? (
                            <span className="font-mono tabular-nums ml-2 text-[#64748B]">
                              ({item.participantNo})
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-flex px-2.5 py-1 rounded-md text-xs font-bold bg-[#EEF2F8] text-[#0B1930]">
                          {item.jenjang}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-mono tabular-nums text-xs font-semibold text-[#334155]">
                        {item.timeSlot}
                      </td>
                      <td className="py-4 px-5 sm:px-7 text-right">
                        {renderStatusPill(item.status)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Official Arena Rules Reference Footer Strip */}
        <div className="bg-[#F6F7FA] border-t border-[#E2E8F0] px-5 py-4 sm:px-7 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <span className="font-bold text-[#0B1930]">Pemanggilan DP (5 Menit): </span>
            <span className="text-[#475569]">
              Tidak masuk setelah 3&times; panggilan dipindah ke akhir (-100 poin).
            </span>
          </div>
          <div>
            <span className="font-bold text-[#0B1930]">Batas Waktu (8 Menit): </span>
            <span className="text-[#475569]">
              Melebihi 8 menit dikenakan pengurangan -5 poin tiap kelipatan 10 detik.
            </span>
          </div>
          <div>
            <span className="font-bold text-[#0B1930]">Kelengkapan Pasukan: </span>
            <span className="text-[#475569]">
              16 orang termasuk Danton; kurang personel dikenakan -150 poin/orang.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
