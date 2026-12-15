'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { DynamicBarackItem, SchoolLevel, getStoredBaracks } from '@/lib/dynamicStore';
import { fetchBaracksFromApi } from '@/lib/api';
import { Search, MapPin, Tent, Building2, X, ShieldCheck, ClipboardCheck, Clock } from 'lucide-react';

const LEVEL_LABELS: Record<'ALL' | SchoolLevel, string> = {
  ALL: 'Semua Jenjang',
  SD: 'SD/MI',
  SMP: 'SMP/MTs',
  SMA: 'SMA/SMK/MA',
};

const LEVEL_BADGE_STYLE: Record<SchoolLevel, string> = {
  SD: 'bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]',
  SMP: 'bg-[#DCFCE7] text-[#09540C] border-[#BBF7D0]',
  SMA: 'bg-[#E2E8F0] text-[#0B1930] border-[#CBD5E1]',
};

export default function PublicBarackPage() {
  const [barackList, setBarackList] = useState<DynamicBarackItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedJenjang, setSelectedJenjang] = useState<'ALL' | SchoolLevel>('ALL');
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const shouldReduceMotion = useReducedMotion();

  const loadBaracks = async () => {
    try {
      const result = await fetchBaracksFromApi();
      if (result.success && result.data && result.data.length > 0) {
        const mapped: DynamicBarackItem[] = result.data.map((item: any) => ({
          id: item.id,
          noTampil: item.participant?.participant_no || item.no_tampil || 'A-00',
          teamName: item.participant?.team_name || item.team_name || '',
          schoolName: item.participant?.school_name || item.school_name || '',
          roomName: item.room_name || '',
          jenjang: (item.participant?.category?.level || item.jenjang || 'SMA') as SchoolLevel,
        }));
        setBarackList(mapped);
      } else {
        const localData = getStoredBaracks();
        setBarackList(localData);
      }
    } catch {
      const localData = getStoredBaracks();
      setBarackList(localData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBaracks();
    const interval = setInterval(() => {
      loadBaracks();
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const roomSummaries = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of barackList) {
      if (!item.roomName) continue;
      if (selectedJenjang !== 'ALL' && item.jenjang !== selectedJenjang) continue;
      counts.set(item.roomName, (counts.get(item.roomName) || 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [barackList, selectedJenjang]);

  const filteredBarack = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return barackList.filter((item) => {
      const matchesJenjang = selectedJenjang === 'ALL' || item.jenjang === selectedJenjang;
      const matchesRoom = !selectedRoom || item.roomName === selectedRoom;
      const matchesQuery =
        !q ||
        item.teamName.toLowerCase().includes(q) ||
        item.schoolName.toLowerCase().includes(q) ||
        item.noTampil.toLowerCase().includes(q) ||
        item.roomName.toLowerCase().includes(q);
      return matchesJenjang && matchesRoom && matchesQuery;
    });
  }, [barackList, selectedJenjang, selectedRoom, searchQuery]);

  const uniqueRoomsCount = useMemo(
    () => new Set(barackList.map((b) => b.roomName).filter(Boolean)).size,
    [barackList]
  );

  const hasActiveFilter = Boolean(searchQuery.trim() || selectedJenjang !== 'ALL' || selectedRoom);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedJenjang('ALL');
    setSelectedRoom(null);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header & Inline Arena Summary */}
      <div className="pb-6 border-b border-[#1E3A63] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold text-[#E89B00]">
            Kampus SMK Negeri 1 Soreang &middot; Kuota 70 Basis
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
            Direktori Ruang Transit &amp; Barak
          </h1>
          <p className="text-sm text-[#C8D6EA] leading-relaxed">
            Cari lokasi ruang kelas transit kontingen sekolah Anda berdasarkan nama pangkalan, nama
            regu, nomor peserta, atau kode ruangan.
          </p>
        </div>

        {/* Open Inline Metrics (No Heavy Boxes) */}
        <dl className="flex items-center gap-6 sm:gap-8 shrink-0 border-t lg:border-t-0 lg:border-l border-[#1E3A63] pt-4 lg:pt-0 lg:pl-8">
          <div>
            <dt className="text-xs text-[#A9BEDB]">Regu Terdata</dt>
            <dd className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[#E89B00] mt-0.5">
              {barackList.length}
            </dd>
          </div>
          <div className="h-9 w-px bg-[#1E3A63]" aria-hidden="true" />
          <div>
            <dt className="text-xs text-[#A9BEDB]">Ruang Barak</dt>
            <dd className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-white mt-0.5">
              {uniqueRoomsCount}
            </dd>
          </div>
        </dl>
      </div>

      {/* Sunlight-Readable High-Contrast Light Directory Board */}
      <section
        aria-label="Daftar Alokasi Ruang Barak"
        className="rounded-xl bg-white text-[#0B1930] border border-[#DCE3EE] overflow-hidden shadow-sm"
      >
        {/* Board Control Bar */}
        <div className="bg-[#F6F7FA] border-b border-[#E2E8F0] px-4 sm:px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Segmented Level Filter */}
          <div
            role="tablist"
            aria-label="Filter Jenjang Peserta"
            className="flex flex-wrap items-center gap-1.5"
          >
            {(['ALL', 'SD', 'SMP', 'SMA'] as const).map((lvl) => {
              const count =
                lvl === 'ALL'
                  ? barackList.length
                  : barackList.filter((b) => b.jenjang === lvl).length;
              const active = selectedJenjang === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedJenjang(lvl);
                    setSelectedRoom(null);
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all active:scale-[0.97] cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0B1930] text-white'
                      : 'bg-white text-[#334155] border border-[#CBD5E1] hover:border-[#0B1930] hover:text-[#0B1930]'
                  }`}
                >
                  {LEVEL_LABELS[lvl]}{' '}
                  <span
                    className={`ml-1 font-mono tabular-nums ${
                      active ? 'text-[#E89B00]' : 'text-[#64748B]'
                    }`}
                  >
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Light Search Input */}
          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari sekolah, regu, ruangan..."
              aria-label="Cari alokasi barak"
              className="w-full pl-10 pr-9 py-2 rounded-lg bg-white border border-[#CBD5E1] text-sm text-[#0B1930] placeholder-[#64748B] focus:outline-none focus:border-[#0B1930] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#64748B] hover:text-[#0B1930] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Room Quick-Filter Chips (shown when rooms exist) */}
        {roomSummaries.length > 0 && (
          <div className="px-4 sm:px-6 py-3 bg-white border-b border-[#E2E8F0] flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-[#64748B] mr-1 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#E89B00]" />
              Ruangan:
            </span>
            <button
              type="button"
              onClick={() => setSelectedRoom(null)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all active:scale-[0.97] cursor-pointer ${
                selectedRoom === null
                  ? 'bg-[#E89B00] text-[#0B1930]'
                  : 'bg-[#F6F7FA] text-[#475569] hover:text-[#0B1930] border border-[#E2E8F0]'
              }`}
            >
              Semua ({barackList.filter((b) => selectedJenjang === 'ALL' || b.jenjang === selectedJenjang).length})
            </button>
            {roomSummaries.map(([room, count]) => {
              const active = selectedRoom === room;
              return (
                <button
                  key={room}
                  type="button"
                  onClick={() => setSelectedRoom((prev) => (prev === room ? null : room))}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all active:scale-[0.97] cursor-pointer ${
                    active
                      ? 'bg-[#E89B00] text-[#0B1930]'
                      : 'bg-[#F6F7FA] text-[#334155] hover:border-[#0B1930] border border-[#E2E8F0]'
                  }`}
                >
                  {room}{' '}
                  <span className="font-mono tabular-nums opacity-75">({count})</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Directory Body */}
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4, 5].map((row) => (
              <div key={row} className="h-14 rounded-lg bg-[#F1F5F9] animate-pulse" />
            ))}
          </div>
        ) : filteredBarack.length === 0 ? (
          <div className="px-6 py-16 text-center max-w-md mx-auto">
            <div className="w-12 h-12 rounded-xl bg-[#F6F7FA] border border-[#E2E8F0] flex items-center justify-center mx-auto mb-4 text-[#0B1930]">
              <Tent className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-[#0B1930]">
              {hasActiveFilter ? 'Alokasi Barak Tidak Ditemukan' : 'Alokasi Barak Belum Dirilis'}
            </h2>
            <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">
              {hasActiveFilter
                ? 'Tidak ada regu atau ruang kelas yang cocok dengan filter pencarian Anda saat ini.'
                : 'Panitia logistik SMKN 1 Soreang sedang memetakan ruang transit kontingen. Data akan tampil otomatis begitu alokasi dipublikasikan.'}
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 px-4 py-2 rounded-lg bg-[#0B1930] text-white text-xs font-semibold hover:bg-[#162E52] transition-all active:scale-[0.97] cursor-pointer"
              >
                Reset Pencarian
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop / Tablet Ledger Table */}
            <motion.div
              key={`${selectedJenjang}-${selectedRoom || 'all'}`}
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              className="hidden md:block overflow-x-auto"
            >
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F6F7FA] border-b border-[#E2E8F0] text-xs font-semibold text-[#475569]">
                    <th className="py-3.5 px-6 w-32">No. Peserta</th>
                    <th className="py-3.5 px-4">Regu &amp; Pangkalan Sekolah</th>
                    <th className="py-3.5 px-4 w-36">Jenjang</th>
                    <th className="py-3.5 px-6 text-right w-56">Ruang Barak Transit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {filteredBarack.map((item) => {
                    const isSelectedRoom = selectedRoom === item.roomName;
                    return (
                      <tr
                        key={item.id}
                        className={`transition-colors ${
                          isSelectedRoom ? 'bg-[#FFFBEB]' : 'hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <td className="py-4 px-6">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#F1F5F9] border border-[#CBD5E1] font-mono tabular-nums text-xs font-bold text-[#0B1930]">
                            {item.noTampil}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="font-bold text-sm text-[#0B1930] leading-snug">
                            {item.teamName}
                          </div>
                          <div className="text-xs text-[#475569] mt-0.5 flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                            <span>{item.schoolName}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-md border text-xs font-semibold ${
                              LEVEL_BADGE_STYLE[item.jenjang] || LEVEL_BADGE_STYLE.SMA
                            }`}
                          >
                            {LEVEL_LABELS[item.jenjang] || item.jenjang}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedRoom((prev) =>
                                prev === item.roomName ? null : item.roomName
                              )
                            }
                            title="Filter peserta di ruangan ini"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E89B00] hover:bg-[#D48D00] text-[#0B1930] font-bold text-xs transition-all active:scale-[0.97] cursor-pointer"
                          >
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span>{item.roomName}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </motion.div>

            {/* Mobile Clean Stacked List */}
            <div className="md:hidden divide-y divide-[#E2E8F0]">
              {filteredBarack.map((item) => (
                <div key={item.id} className="p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#F1F5F9] border border-[#CBD5E1] font-mono tabular-nums text-xs font-bold text-[#0B1930]">
                      {item.noTampil}
                    </span>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-md border text-xs font-semibold ${
                        LEVEL_BADGE_STYLE[item.jenjang] || LEVEL_BADGE_STYLE.SMA
                      }`}
                    >
                      {LEVEL_LABELS[item.jenjang] || item.jenjang}
                    </span>
                  </div>

                  <div>
                    <div className="font-bold text-sm text-[#0B1930]">{item.teamName}</div>
                    <div className="text-xs text-[#475569] mt-0.5 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                      <span className="truncate">{item.schoolName}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
                    <span className="text-xs text-[#64748B]">Ruang Transit</span>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedRoom((prev) => (prev === item.roomName ? null : item.roomName))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#E89B00] text-[#0B1930] font-bold text-xs cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{item.roomName}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Board Footer */}
        <div className="bg-[#F6F7FA] border-t border-[#E2E8F0] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
          <span>
            Menampilkan{' '}
            <strong className="text-[#0B1930] font-mono tabular-nums">
              {filteredBarack.length}
            </strong>{' '}
            dari{' '}
            <strong className="text-[#0B1930] font-mono tabular-nums">{barackList.length}</strong>{' '}
            alokasi ruang barak
          </span>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-[#0B1930] font-semibold underline underline-offset-2 hover:text-[#D61A13] cursor-pointer"
            >
              Tampilkan semua ruangan
            </button>
          )}
        </div>
      </section>

      {/* Bottom 3-Column Reference Strip: Ketentuan Barak & Kebersihan */}
      <section
        aria-label="Ketentuan Barak dan Kebersihan"
        className="pt-6 border-t border-[#1E3A63] grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Clock className="w-4 h-4 text-[#E89B00] shrink-0" />
            <h2>Penempatan Sejak Registrasi Ulang</h2>
          </div>
          <p className="text-xs text-[#C8D6EA] leading-relaxed">
            Setiap kontingen menempati ruang kelas sesuai alokasi resmi panitia logistik mulai
            registrasi ulang pukul 06.00 WIB hingga penutupan kegiatan.
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <ClipboardCheck className="w-4 h-4 text-[#E89B00] shrink-0" />
            <h2>Penilaian Piala Kebersihan Barak</h2>
          </div>
          <p className="text-xs text-[#C8D6EA] leading-relaxed">
            Kerapian dan kebersihan ruang transit dipantau langsung oleh Dewan Juri untuk kategori
            Piala Kebersihan Barak serta Basis Tergiat.
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <ShieldCheck className="w-4 h-4 text-[#E89B00] shrink-0" />
            <h2>Keamanan Perlengkapan Regu</h2>
          </div>
          <p className="text-xs text-[#C8D6EA] leading-relaxed">
            Pastikan pembina atau pendamping berjaga di ruang barak saat regu berada di arena
            lomba. Dilarang memindahkan meja kelas tanpa seizin panitia.
          </p>
        </div>
      </section>
    </div>
  );
}
