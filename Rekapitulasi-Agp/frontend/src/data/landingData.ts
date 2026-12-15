export const JUKLAK_PDF_URL = '/Juklak_AGP_IV_SMKN1_Soreang.pdf';
export const JUKLAK_DOWNLOAD_NAME = 'Juklak_Resmi_AGP_IV_2027_SMKN1_Soreang.pdf';

export type ShowcaseCategory = 'ALL' | 'PERIODE_1' | 'PERIODE_2' | 'PERIODE_3';

export interface HeroStat {
  label: string;
  value: string;
  desc?: string;
}

export interface HeroHighlightCard {
  id: string;
  code: string;
  category: string;
  title: string;
  subtitle: string;
  metric: string;
  imageUrl: string;
  accent?: boolean;
}

export interface PortalAccessCard {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  badge: string;
  href: string;
  imageUrl: string;
  isDownload?: boolean;
  actionLabel?: string;
}

export interface ShowcaseCardItem {
  id: string;
  code: string;
  category: Exclude<ShowcaseCategory, 'ALL'>;
  categoryLabel: string;
  title: string;
  subtitle: string;
  weightLabel: string;
  arenaLabel: string;
  description: string;
  tags: string[];
  imageUrl: string;
  highlight?: boolean;
}

export interface AbaAbaGroup {
  groupCode: string;
  groupTitle: string;
  items: string[];
}

export interface LkbbPenalty {
  code: string;
  rule: string;
  deduction: string;
}

export interface TimelineItem {
  step: string;
  date: string;
  title: string;
  description: string;
  status: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface ContactPerson {
  name: string;
  phone: string;
  role: string;
}

export interface CompetitionPeriodItem {
  period: string;
  code: string;
  title: string;
  scope: string;
  weight: string;
  arena: string;
  highlight?: boolean;
}

// ==========================================
// DATA COLLECTIONS (JUKLAK RESMI AGP IV 2027)
// ==========================================

export const HERO_STATS: HeroStat[] = [
  { label: 'KUOTA MAKSIMAL', value: '70 Basis', desc: 'Min. 2 Regu/Sangga per Basis' },
  { label: 'TOTAL KEJUARAAN', value: '329 Piala', desc: '25 Piala Umum & 304 Piala Tetap' },
  { label: 'PASUKAN LKBB', value: '16 Orang', desc: 'Per Basis Termasuk Danton' },
  { label: 'ANGGOTA REGU', value: '8 Orang', desc: '4 Bank Soal • 2 Sem • 2 Morse' },
];

export const COMPETITION_PERIODS: CompetitionPeriodItem[] = [
  {
    period: 'PERIODE I',
    code: 'PRA-LOMBA & DARING',
    title: 'Daftar Ulang, Foto Kreasi & Video Fashion Show',
    scope:
      'Daftar ulang ke-1 (27 Maret 2027) pengumpulan 7 berkas wajib dalam amplop kabinet Airmail No. 310, daftar ulang ke-2 (03–04 April 2027), serta seleksi daring Foto Kreasi IG @kiranicrew_official dan Video Fashion Show Daur Ulang TikTok @kiranicrew_ bertema Pahlawan Pendidikan.',
    weight: 'Syarat Wajib & Seleksi 3 Finalis/Golongan',
    arena: 'Sekretariat, Instagram & TikTok Resmi',
  },
  {
    period: 'PERIODE II',
    code: 'MATERI PRAMUKA',
    title: 'Upacara Pembukaan, Bank Soal, Semaphore & Morse',
    scope:
      'Bank Soal 100 PG via Google Form menggunakan 1 ponsel per regu (estafet 4 orang selama 10 menit: 2+2+3+3 menit), serta Semaphore (2 orang/regu) dan Morse (2 orang/regu) 10 huruf acak melalui proyektor (SD 0,7 detik • SMP 0,5 detik • SMA 0,3 detik).',
    weight: 'Akumulasi Skor Materi Regu PA & PI',
    arena: 'Lapangan Upacara & Ruang Kelas SMKN 1 Soreang',
  },
  {
    period: 'PERIODE III',
    code: 'ARENA UTAMA & FINAL',
    title: 'LKBB, Parade Semaphore & Grand Final Fashion Show',
    scope:
      'LKBB Perpang TNI No. 58/2018 per basis (16 orang termasuk Danton, lapangan 20 x 12 m, durasi 8 menit), Parade Semaphore musik 4 menit (8 orang bagi basis pengirim minimal 3 regu/sangga), serta panggung langsung Grand Final 3 basis terbaik Fashion Show tiap golongan.',
    weight: '70% PBB Dasar • 20% Variasi • 10% Danton',
    arena: 'Lapangan Utama 20 x 12 m & Panggung Utama',
    highlight: true,
  },
];

export const PORTAL_CARDS: PortalAccessCard[] = [
  {
    id: 'portal-1',
    code: 'PORTAL 01',
    title: 'Urutan Tampil Arena',
    subtitle: 'Pantau antrean kavling 20 x 12 m secara langsung',
    badge: 'SEDANG TAMPIL',
    href: '/schedule',
    imageUrl: '/images/landing/card-lkbb.jpg',
    actionLabel: 'Pantau Urutan Tampil',
  },
  {
    id: 'portal-2',
    code: 'PORTAL 02',
    title: 'Direktori Barak',
    subtitle: 'Pencarian lokasi ruang transit SMKN 1 Soreang',
    badge: 'KUOTA 70 BASIS',
    href: '/barack',
    imageUrl: '/images/landing/card-pionering.jpg',
    actionLabel: 'Cari Ruang Barak',
  },
  {
    id: 'portal-3',
    code: 'PORTAL 03',
    title: 'Klasemen & Nilai',
    subtitle: 'Transparansi rekapitulasi nilai juri dan pengumuman 329 piala',
    badge: 'NILAI RESMI',
    href: '/live-score',
    imageUrl: '/images/landing/card-trophy.jpg',
    actionLabel: 'Buka Rekapitulasi Nilai',
  },
  {
    id: 'portal-4',
    code: 'JUKLAK RESMI',
    title: 'Unduh Juklak PDF',
    subtitle: 'Petunjuk pelaksanaan resmi AGP IV 2027 dan formulir pendaftaran',
    badge: 'PDF 18 HALAMAN',
    href: JUKLAK_PDF_URL,
    imageUrl: '/images/landing/card-sandi.jpg',
    isDownload: true,
    actionLabel: 'Unduh Berkas Juklak',
  },
];

export const SHOWCASE_ITEMS: ShowcaseCardItem[] = [
  {
    id: 'sc-01',
    code: 'P-III / 01',
    category: 'PERIODE_3',
    categoryLabel: 'Periode III • Utama',
    title: 'LKBB (PBB Dasar, Variasi Formasi & Danton)',
    subtitle: 'Acuan PERPANG TNI Nomor 58 Tahun 2018 • Dewan Juri TNI, Polisi & Satlak PBB',
    weightLabel: '70% PBB • 20% Variasi • 10% Danton',
    arenaLabel: 'Lapangan Utama 20 x 12 m',
    description:
      'Dilaksanakan per basis (16 orang termasuk Danton; Putra, Putri, atau Campuran) dengan batas durasi 8 menit. PBB Dasar dilaksanakan tanpa tongkat dan seluruh aba-aba wajib dihafal secara berurutan.',
    tags: ['16 Orang/Basis', 'Durasi 8 Menit', 'PERPANG TNI No. 58/2018'],
    imageUrl: '/images/landing/card-lkbb.jpg',
    highlight: true,
  },
  {
    id: 'sc-02',
    code: 'P-III / 02',
    category: 'PERIODE_3',
    categoryLabel: 'Periode III • Atraksi Basis',
    title: 'Parade Semaphore',
    subtitle: 'Etika, Kreativitas, Keindahan, Ketepatan, Kesulitan & Kekompakan Kostum',
    weightLabel: '8 Orang/Basis • Musik 4 Menit',
    arenaLabel: 'Arena Utama (Bersamaan LKBB)',
    description:
      'Diikuti oleh basis yang mengirimkan minimal 3 regu/sangga (diwakili 8 orang putra, putri, atau campuran). Musik disediakan oleh panitia berdurasi 4 menit dengan seragam Pramuka dan aksesori tambahan.',
    tags: ['Min. 3 Regu/Basis', '8 Orang/Basis', 'Musik 4 Menit'],
    imageUrl: '/images/landing/card-pionering.jpg',
  },
  {
    id: 'sc-03',
    code: 'P-II / 03',
    category: 'PERIODE_2',
    categoryLabel: 'Periode II • Isyarat Proyektor',
    title: 'Semaphore & Morse (Putra / Putri)',
    subtitle: '10 Huruf Acak via Video Proyektor • 1x Pengulangan • Waktu Salin 1 Menit',
    weightLabel: '2 Orang/Regu per Lomba',
    arenaLabel: 'Ruang Kelas SMKN 1 Soreang',
    description:
      'Masing-masing diwakili 2 orang per regu/sangga. Soal disajikan berupa video proyektor 10 huruf acak dengan kecepatan SD/MI 0,7 detik, SMP/MTs 0,5 detik, dan SMA/SMK/MA 0,3 detik.',
    tags: ['SD 0,7s • SMP 0,5s • SMA 0,3s', '10 Huruf Acak', '2 Orang/Regu'],
    imageUrl: '/images/landing/card-sandi.jpg',
  },
  {
    id: 'sc-04',
    code: 'P-II / 04',
    category: 'PERIODE_2',
    categoryLabel: 'Periode II • Wawasan Pramuka',
    title: 'Bank Soal Google Form (100 Soal PG)',
    subtitle: 'Estafet 4 Orang/Regu • Total 10 Menit (2 + 2 + 3 + 3 Menit)',
    weightLabel: '4 Orang/Regu • 10 Menit',
    arenaLabel: 'Lapangan Upacara',
    description:
      'Dilaksanakan setelah upacara pembukaan menggunakan 1 unit ponsel per regu. Orang ke-1 dan ke-2 mengerjakan masing-masing 2 menit, dilanjutkan orang ke-3 dan ke-4 masing-masing 3 menit.',
    tags: ['100 Soal PG', '4 Orang (10 Menit)', '1 Unit HP Google Form'],
    imageUrl: '/images/landing/card-knowledge.jpg',
  },
  {
    id: 'sc-05',
    code: 'P-I & III / 05',
    category: 'PERIODE_3',
    categoryLabel: 'Periode I & III • Kreativitas Busana',
    title: 'Fashion Show Kreasi Daur Ulang',
    subtitle: 'Penyisihan Video TikTok @kiranicrew_ & Grand Final Live 3 Basis Terbaik',
    weightLabel: '2 Orang/Basis • Tema Pahlawan Pendidikan',
    arenaLabel: 'TikTok & Panggung Utama AGP',
    description:
      'Busana bahan daur ulang bertema Pahlawan Pendidikan (Ki Hajar Dewantara & R.A. Kartini). Tiga basis terbaik tiap golongan diumumkan 01 April 2027 untuk tampil langsung di panggung Grand Final Periode III.',
    tags: ['TikTok @kiranicrew_', 'Top 3 Grand Final Live', 'Busana Daur Ulang'],
    imageUrl: '/images/landing/card-trophy.jpg',
  },
  {
    id: 'sc-06',
    code: 'P-I / 06',
    category: 'PERIODE_1',
    categoryLabel: 'Periode I • Administrasi & Karya Foto',
    title: 'Administrasi Airmail 310 & Foto Kreasi IG',
    subtitle: '7 Berkas Wajib Keikutsertaan & Foto IG @kiranicrew_official',
    weightLabel: 'Batas Kirim 27 Maret 2027 (18.00 WIB)',
    arenaLabel: 'Sekretariat & Instagram Resmi',
    description:
      'Pengumpulan 7 berkas wajib di amplop kabinet Airmail No. 310 (27 Maret 2027, 10.00–14.00 WIB) serta lomba Foto Kreasi bertema Pahlawan Pendidikan (kategori juara Likes Terbanyak & Penilaian Juri).',
    tags: ['Amplop Airmail 310', 'IG @kiranicrew_official', 'Tema Pahlawan Pendidikan'],
    imageUrl: '/images/landing/card-pionering.jpg',
  },
];

export const ABA_ABA_SD_GROUPS: AbaAbaGroup[] = [
  {
    groupCode: 'A',
    groupTitle: 'Gerakan Berkumpul',
    items: ['1. Bersaf Kumpul'],
  },
  {
    groupCode: 'B',
    groupTitle: 'Gerakan Di Tempat',
    items: [
      '2. Sikap Sempurna',
      '3. Istirahat di Tempat',
      '4. Parade Periksa Kerapihan',
      '5. Berhitung',
      '6. Hormat',
      '7. 1/2 Lengan Lencang Kanan',
      '8. Lencang Kanan',
      '9. Hadap Serong Kanan',
      '10. Hadap Serong Kiri',
      '11. Balik Kanan',
      '12. Hadap Kanan',
      '13. Lencang Depan',
      '14. Jalan di Tempat',
    ],
  },
  {
    groupCode: 'C',
    groupTitle: 'Gerakan Berpindah Tempat',
    items: ['15. 4 Langkah ke Belakang', '16. 3 Langkah ke Depan'],
  },
  {
    groupCode: 'D',
    groupTitle: 'Gerakan Diam ke Berjalan',
    items: ['17. Langkah Perlahan', '18. Langkah Biasa', '19. Langkah Lari'],
  },
  {
    groupCode: 'E',
    groupTitle: 'Gerakan Berjalan ke Berjalan',
    items: [
      '20. Tiap-Tiap Banjar 2x Belok Kanan',
      '21. Langkah Tegap',
      '22. Hormat Kanan',
      '23. Tiap-Tiap Banjar 2x Belok Kiri',
      '24. Hadap Kanan Henti',
    ],
  },
  {
    groupCode: 'F & G',
    groupTitle: 'Variasi / Formasi & Gerakan Bubar',
    items: ['F. Variasi / Formasi', '25. Bubar'],
  },
];

export const ABA_ABA_SMP_SMA_GROUPS: AbaAbaGroup[] = [
  {
    groupCode: 'A',
    groupTitle: 'Gerakan Berjalan ke Berjalan (Berurutan)',
    items: [
      '1. Langkah Biasa',
      '2. Ganti Langkah',
      '3. 2x Belok Kanan (SMP/MTs) / 2x Belok Kiri (SMA/SMK/MA)',
      '4. Lari Maju',
      '5. Tiap-Tiap Banjar 2x Belok Kanan',
      '6. Hormat Kiri',
      '7. Langkah Perlahan',
      '8. Melintang Kanan/Kiri',
      '9. Haluan Kanan/Kiri',
    ],
  },
  {
    groupCode: 'B',
    groupTitle: 'Gerakan Berpindah Tempat',
    items: ['10. 3 Langkah ke Depan', '11. 4 Langkah ke Belakang'],
  },
  {
    groupCode: 'C',
    groupTitle: 'Gerakan Di Tempat',
    items: [
      '12. Istirahat di Tempat',
      '13. Sikap Sempurna',
      '14. Hormat',
      '15. Setengah Lencang Kanan/Kiri',
      '16. Hadap Kanan',
      '17. Lencang Depan',
      '18. Berhitung',
      '19. Hadap Kiri',
      '20. Hadap Serong Kanan',
      '21. Periksa Kerapihan',
      '22. Hadap Serong Kiri',
      '23. Balik Kanan',
      '24. Jalan di Tempat',
    ],
  },
  {
    groupCode: 'D & E',
    groupTitle: 'Variasi / Formasi & Gerakan Bubar',
    items: ['D. Variasi / Formasi', '25. Bubar'],
  },
];

export const LKBB_PENALTIES: LkbbPenalty[] = [
  {
    code: 'PENALTI 01',
    rule: 'Tidak memasuki Daerah Persiapan (DP) setelah dipanggil 3x berturut-turut (urutan dipindah ke akhir)',
    deduction: '-100 Poin',
  },
  {
    code: 'PENALTI 02',
    rule: 'Pasukan pada saat memasuki Daerah Persiapan dan tampil tidak lengkap (kurang dari 16 orang)',
    deduction: '-150 Poin / Orang',
  },
  {
    code: 'PENALTI 03',
    rule: 'Melebihi batas waktu tampil (lebih dari 8 menit, berlaku untuk kelipatan)',
    deduction: '-5 Poin / 10 Detik',
  },
  {
    code: 'PENALTI 04',
    rule: 'Melewati atau menginjak garis lapangan perlombaan (20 x 12 meter)',
    deduction: '-5 Poin / Orang',
  },
  {
    code: 'PENALTI 05',
    rule: 'Pembina atau pihak lain memberi tahu aba-aba kepada pesertanya saat tampil',
    deduction: '-50 Poin',
  },
];

export const TIMELINE_DATA: TimelineItem[] = [
  {
    step: '01',
    date: 's.d. 20 Maret 2027 (10.00–16.00 WIB)',
    title: 'Pendaftaran Kontingen (Kuota 70 Basis)',
    description:
      'Pendaftaran Senin s.d. Sabtu di Sekretariat SMKN 1 Soreang (Minggu tutup). Biaya Rp 400.000/Regu via Bank Mandiri 1310025740954 a.n. Muhammad Redittia (minimal 2 Regu/Sangga tiap Basis).',
    status: 'Pendaftaran',
  },
  {
    step: '02',
    date: 'Sabtu, 20 Maret 2027 (08.00–12.00 WIB)',
    title: 'Jumpa Teknik (Technical Meeting)',
    description:
      'Dilaksanakan di Kampus SMK Negeri 1 Soreang. Setiap Basis wajib diwakili oleh 1 orang Pembina dan 1 orang Peserta AGP-IV.',
    status: 'Jumpa Teknik',
  },
  {
    step: '03',
    date: '27 Maret – 01 April 2027',
    title: 'Periode I: Daftar Ulang Ke-1 & Seleksi Daring',
    description:
      'Daftar ulang ke-1 berkas Airmail No. 310 (27 Maret, 10.00–14.00 WIB), batas kirim Foto IG & Video Fashion Show TikTok (27 Maret, 18.00 WIB), unggah karya (29–31 Maret), dan pengumuman Finalis Fashion Show (01 April).',
    status: 'Periode I',
  },
  {
    step: '04',
    date: '03 & 04 April 2027 (07.00 WIB – Selesai)',
    title: 'Hari Utama Pelaksanaan AGP IV 2027',
    description:
      'Sabtu 03 April 2027 untuk SMP/MTs & SMA/SMK/MA, Minggu 04 April 2027 untuk SD/MI (Daftar Ulang Ke-2 pukul 05.30–07.00 WIB). Meliputi Periode II, Periode III, dan pengumuman 329 piala kejuaraan.',
    status: 'Hari Utama',
  },
];

export const FAQ_DATA: FaqItem[] = [
  {
    q: 'Berapa kuota basis, jumlah anggota Regu/Sangga, dan aturan pengiriman tiap Basis?',
    a: 'Kuota pendaftaran dibatasi maksimal 70 Basis dan setiap Basis wajib mengirimkan minimal 2 Regu/Sangga (8 orang tiap Regu/Sangga). Untuk LKBB diwakili 16 orang per Basis termasuk Danton, sedangkan Parade Semaphore diikuti 8 orang per Basis khusus bagi Basis yang mengirimkan minimal 3 Regu/Sangga.',
  },
  {
    q: 'Berapa biaya pendaftaran AGP IV 2027 dan ke mana rekening pembayarannya?',
    a: 'Biaya pendaftaran sebesar Rp 400.000,- (Empat Ratus Ribu Rupiah) tiap Regu/Sangga. Pembayaran ditransfer melalui Bank Mandiri No. Rekening 1310025740954 a.n. Muhammad Redittia, atau langsung di Sekretariat Kampus SMKN 1 Soreang (Senin–Sabtu pukul 10.00–16.00 WIB s.d. 20 Maret 2027).',
  },
  {
    q: 'Kapan jadwal pelaksanaan hari utama untuk SD/MI, SMP/MTs, dan SMA/SMK/MA?',
    a: 'Pelaksanaan utama berlangsung dua hari pada 03 & 04 April 2027 mulai pukul 07.00 WIB s.d. selesai (keterlambatan hadir pukul 07.00 WIB dikenakan pengurangan -10 poin pada mata lomba yang tertinggal). Daftar Ulang Ke-2 dibuka pukul 05.30–07.00 WIB: Sabtu, 03 April 2027 untuk SMP/MTs & SMA/SMK/MA, serta Minggu, 04 April 2027 untuk SD/MI.',
  },
  {
    q: 'Bagaimana aturan Bank Soal, Semaphore/Morse, dan pengajuan protes resmi?',
    a: 'Bank Soal (100 PG Google Form, 1 HP/regu) dikerjakan estafet 4 orang selama 10 menit (2+2+3+3 menit). Semaphore & Morse masing-masing 2 orang/regu menjawab 10 huruf acak via video proyektor (SD 0,7s, SMP 0,5s, SMA 0,3s; salin 1 menit). Protes hanya berlaku maksimal 3 jam setelah pengumuman juara oleh Pembina peserta Jumpa Teknik dengan Surat Pengajuan Protes dan bukti sah (tanpa bukti dikenakan biaya Rp 100.000,-).',
  },
];

export const CONTACT_PERSONS: ContactPerson[] = [
  { name: 'Rafi Arsy Renaisan', phone: '0821-1523-5323', role: 'Ketua Pelaksana AGP IV' },
  { name: 'Muhammad Redittia', phone: '0831-2860-3800', role: 'Bendahara & Konfirmasi Transfer' },
  { name: 'Fadhlan Dhafin Tsabitah', phone: '0812-2455-0525', role: 'Sekretaris Sangga Kerja' },
];
