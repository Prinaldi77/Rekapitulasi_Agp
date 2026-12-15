import { SchoolLevel } from './dynamicStore';

export type MateriLombaType =
  | 'LKBB'
  | 'BANK_SOAL'
  | 'SEMAPHORE'
  | 'MORSE'
  | 'PARADE_SEMAPHORE'
  | 'MINI_PIONERING'
  | 'KEBERSIHAN'
  | 'FASHION_SHOW'
  | 'ADMINISTRASI'
  | 'FOTO_EKSPRESI'
  | 'BASIS_TERGIAT';

export type JudgeNumber = 1 | 2 | 3;

export interface PenaltyRule {
  id: string;
  label: string;
  description: string;
  pointsPerUnit: number;
  unitLabel: string;
  maxUnits: number;
}

export interface ScoreCriterion {
  id: string;
  categoryGroup: 'PBB_DASAR' | 'VARIASI_FORMASI' | 'DANTON';
  subGroup?: string;
  no: number;
  name: string;
  minScore: number;
  maxScore: number;
}

export const LKBB_PENALTY_RULES: PenaltyRule[] = [
  {
    id: 'pen_dp',
    label: '1. Terlambat Masuk Daerah Persiapan (DP)',
    description: 'Tidak masuk DP setelah pemanggilan 3 kali berturut-turut (-100 poin)',
    pointsPerUnit: 100,
    unitLabel: 'Pelanggaran (0/1)',
    maxUnits: 1,
  },
  {
    id: 'pen_personel',
    label: '2. Pasukan Tampil Tidak Lengkap (< 16 Orang)',
    description: 'Jumlah anggota kurang dari 16 orang termasuk Danton (-150 poin / orang)',
    pointsPerUnit: 150,
    unitLabel: 'Orang Kurang',
    maxUnits: 15,
  },
  {
    id: 'pen_waktu',
    label: '3. Melebihi Batas Waktu Tampil (> 8 Menit)',
    description: 'Kelebihan durasi tampil di atas 8 menit (-5 poin / 10 detik)',
    pointsPerUnit: 5,
    unitLabel: 'Kelipatan 10 Detik',
    maxUnits: 30,
  },
  {
    id: 'pen_garis',
    label: '4. Melewati / Menginjak Garis Lapangan (20 x 12 m)',
    description: 'Anggota menginjak atau keluar garis batas kavling (-5 poin / orang)',
    pointsPerUnit: 5,
    unitLabel: 'Orang / Kejadian',
    maxUnits: 30,
  },
  {
    id: 'pen_bantuan',
    label: '5. Pembina / Pihak Lain Memberi Tahu Aba-Aba',
    description: 'Intervensi aba-aba dari luar lapangan saat tampil (-50 poin)',
    pointsPerUnit: 50,
    unitLabel: 'Pelanggaran (0/1)',
    maxUnits: 5,
  },
];

export const ADMIN_RUBRIC_ITEMS = [
  { id: 'adm_formulir', label: '1. Formulir Pendaftaran', points: 15 },
  { id: 'adm_kwitansi', label: '2. Kwitansi Pembayaran Pendaftaran', points: 20 },
  { id: 'adm_kta', label: '3. Fotokopi KTA Pramuka / Surat Ket. Mabigus', points: 15 },
  { id: 'adm_bpjs', label: '4. Kartu BPJS / Asuransi Kesehatan', points: 15 },
  { id: 'adm_mandat', label: '5. Surat Mandat dari Mabigus / Pembina Gudep', points: 10 },
  { id: 'adm_izin', label: '6. Surat Izin Orang Tua', points: 10 },
  { id: 'adm_bumbung', label: '7. Bumbung Kemanusiaan', points: 15 },
];

export const SINGLE_MATERI_OPTIONS: { key: Exclude<MateriLombaType, 'LKBB'>; label: string; maxScore: number }[] = [
  { key: 'BANK_SOAL', label: 'BANK SOAL (Google Form)', maxScore: 500 },
  { key: 'SEMAPHORE', label: 'SEMAPHORE', maxScore: 100 },
  { key: 'MORSE', label: 'MORSE', maxScore: 100 },
  { key: 'PARADE_SEMAPHORE', label: 'PARADE SEMAPHORE', maxScore: 100 },
  { key: 'FASHION_SHOW', label: 'FASHION SHOW', maxScore: 100 },
  { key: 'FOTO_EKSPRESI', label: 'FOTO KREASI', maxScore: 100 },
  { key: 'KEBERSIHAN', label: 'KEBERSIHAN', maxScore: 100 },
  { key: 'BASIS_TERGIAT', label: 'BASIS TERGIAT', maxScore: 100 },
  { key: 'ADMINISTRASI', label: 'ADMINISTRASI (Airmail 310)', maxScore: 100 },
];

// ABA-ABA PBB PENGGALANG SD/MI (Juklak AGP-IV 2027)
export const CRITERIA_SD: ScoreCriterion[] = [
  { id: 'sd_1', categoryGroup: 'PBB_DASAR', subGroup: 'A. GERAKAN BERKUMPUL', no: 1, name: 'BERSAF KUMPUL', minScore: 15, maxScore: 25 },
  { id: 'sd_2', categoryGroup: 'PBB_DASAR', subGroup: 'B. GERAKAN DI TEMPAT', no: 2, name: 'SIKAP SEMPURNA', minScore: 8, maxScore: 18 },
  { id: 'sd_3', categoryGroup: 'PBB_DASAR', subGroup: 'B. GERAKAN DI TEMPAT', no: 3, name: 'ISTIRAHAT DI TEMPAT', minScore: 8, maxScore: 18 },
  { id: 'sd_4', categoryGroup: 'PBB_DASAR', subGroup: 'B. GERAKAN DI TEMPAT', no: 4, name: 'PARADE PERIKSA KERAPIHAN', minScore: 15, maxScore: 25 },
  { id: 'sd_5', categoryGroup: 'PBB_DASAR', subGroup: 'B. GERAKAN DI TEMPAT', no: 5, name: 'BERHITUNG', minScore: 8, maxScore: 18 },
  { id: 'sd_6', categoryGroup: 'PBB_DASAR', subGroup: 'B. GERAKAN DI TEMPAT', no: 6, name: 'HORMAT', minScore: 8, maxScore: 18 },
  { id: 'sd_7', categoryGroup: 'PBB_DASAR', subGroup: 'B. GERAKAN DI TEMPAT', no: 7, name: '1/2 LENGAN LENCANG KANAN', minScore: 8, maxScore: 18 },
  { id: 'sd_8', categoryGroup: 'PBB_DASAR', subGroup: 'B. GERAKAN DI TEMPAT', no: 8, name: 'LENCANG KANAN', minScore: 8, maxScore: 18 },
  { id: 'sd_9', categoryGroup: 'PBB_DASAR', subGroup: 'B. GERAKAN DI TEMPAT', no: 9, name: 'HADAP SERONG KANAN', minScore: 8, maxScore: 18 },
  { id: 'sd_10', categoryGroup: 'PBB_DASAR', subGroup: 'B. GERAKAN DI TEMPAT', no: 10, name: 'HADAP SERONG KIRI', minScore: 8, maxScore: 18 },
  { id: 'sd_11', categoryGroup: 'PBB_DASAR', subGroup: 'B. GERAKAN DI TEMPAT', no: 11, name: 'BALIK KANAN', minScore: 8, maxScore: 18 },
  { id: 'sd_12', categoryGroup: 'PBB_DASAR', subGroup: 'B. GERAKAN DI TEMPAT', no: 12, name: 'HADAP KANAN', minScore: 8, maxScore: 18 },
  { id: 'sd_13', categoryGroup: 'PBB_DASAR', subGroup: 'B. GERAKAN DI TEMPAT', no: 13, name: 'LENCANG DEPAN', minScore: 8, maxScore: 18 },
  { id: 'sd_14', categoryGroup: 'PBB_DASAR', subGroup: 'B. GERAKAN DI TEMPAT', no: 14, name: 'JALAN DI TEMPAT', minScore: 8, maxScore: 18 },
  { id: 'sd_15', categoryGroup: 'PBB_DASAR', subGroup: 'C. GERAKAN BERPINDAH TEMPAT', no: 15, name: '4 LANGKAH KE BELAKANG', minScore: 16, maxScore: 26 },
  { id: 'sd_16', categoryGroup: 'PBB_DASAR', subGroup: 'C. GERAKAN BERPINDAH TEMPAT', no: 16, name: '3 LANGKAH KE DEPAN', minScore: 16, maxScore: 26 },
  { id: 'sd_19', categoryGroup: 'PBB_DASAR', subGroup: 'D. GERAKAN DIAM KE BERJALAN', no: 17, name: 'LANGKAH PERLAHAN', minScore: 15, maxScore: 35 },
  { id: 'sd_20', categoryGroup: 'PBB_DASAR', subGroup: 'D. GERAKAN DIAM KE BERJALAN', no: 18, name: 'LANGKAH BIASA', minScore: 15, maxScore: 35 },
  { id: 'sd_21', categoryGroup: 'PBB_DASAR', subGroup: 'D. GERAKAN DIAM KE BERJALAN', no: 19, name: 'LANGKAH LARI', minScore: 15, maxScore: 35 },
  { id: 'sd_22', categoryGroup: 'PBB_DASAR', subGroup: 'E. GERAKAN BERJALAN KE BERJALAN', no: 20, name: 'TIAP-TIAP BANJAR 2X BELOK KANAN', minScore: 10, maxScore: 40 },
  { id: 'sd_23', categoryGroup: 'PBB_DASAR', subGroup: 'E. GERAKAN BERJALAN KE BERJALAN', no: 21, name: 'LANGKAH TEGAP', minScore: 10, maxScore: 40 },
  { id: 'sd_24', categoryGroup: 'PBB_DASAR', subGroup: 'E. GERAKAN BERJALAN KE BERJALAN', no: 22, name: 'HORMAT KANAN', minScore: 10, maxScore: 40 },
  { id: 'sd_25', categoryGroup: 'PBB_DASAR', subGroup: 'E. GERAKAN BERJALAN KE BERJALAN', no: 23, name: 'TIAP-TIAP BANJAR 2X BELOK KIRI', minScore: 10, maxScore: 40 },
  { id: 'sd_26', categoryGroup: 'PBB_DASAR', subGroup: 'E. GERAKAN BERJALAN KE BERJALAN', no: 24, name: 'HADAP KANAN HENTI', minScore: 10, maxScore: 40 },
  { id: 'sd_27', categoryGroup: 'PBB_DASAR', subGroup: 'F. GERAKAN BUBAR', no: 25, name: 'BUBAR', minScore: 15, maxScore: 25 },
  { id: 'sd_v1', categoryGroup: 'VARIASI_FORMASI', subGroup: 'G. VARIASI / FORMASI (20%)', no: 1, name: 'KEINDAHAN GERAKAN', minScore: 21, maxScore: 30 },
  { id: 'sd_v2', categoryGroup: 'VARIASI_FORMASI', subGroup: 'G. VARIASI / FORMASI (20%)', no: 2, name: 'KEKOMPAKAN', minScore: 21, maxScore: 30 },
  { id: 'sd_v3', categoryGroup: 'VARIASI_FORMASI', subGroup: 'G. VARIASI / FORMASI (20%)', no: 3, name: 'KESULITAN GERAKAN', minScore: 31, maxScore: 40 },
  { id: 'sd_v4', categoryGroup: 'VARIASI_FORMASI', subGroup: 'G. VARIASI / FORMASI (20%)', no: 4, name: 'UNSUR PBB MURNI', minScore: 31, maxScore: 40 },
  { id: 'sd_v5', categoryGroup: 'VARIASI_FORMASI', subGroup: 'G. VARIASI / FORMASI (20%)', no: 5, name: 'KEKREATIFAN', minScore: 21, maxScore: 30 },
  { id: 'sd_v6', categoryGroup: 'VARIASI_FORMASI', subGroup: 'G. VARIASI / FORMASI (20%)', no: 6, name: 'ETIKA', minScore: 21, maxScore: 30 },
  { id: 'sd_d1', categoryGroup: 'DANTON', no: 1, name: 'SIKAP / POSTUR', minScore: 5, maxScore: 15 },
  { id: 'sd_d2', categoryGroup: 'DANTON', no: 2, name: 'CARA MEMBERIKAN INSTRUKSI (LAGAM)', minScore: 10, maxScore: 20 },
  { id: 'sd_d3', categoryGroup: 'DANTON', no: 3, name: 'KETEPATAN PEMBERIAN ABA-ABA', minScore: 15, maxScore: 25 },
  { id: 'sd_d4', categoryGroup: 'DANTON', no: 4, name: 'PENGUASAAN LAPANGAN', minScore: 15, maxScore: 25 },
  { id: 'sd_d5', categoryGroup: 'DANTON', no: 5, name: 'INTONASI / INTERVAL PEMBERIAN ABA-ABA', minScore: 5, maxScore: 15 },
];

function buildUpperLevelCriteria(prefix: 'smp' | 'sma', belokLabel: string): ScoreCriterion[] {
  return [
    { id: `${prefix}_1`, categoryGroup: 'PBB_DASAR', subGroup: 'A. GERAKAN BERJALAN KE BERJALAN', no: 1, name: 'LANGKAH BIASA', minScore: 15, maxScore: 35 },
    { id: `${prefix}_2`, categoryGroup: 'PBB_DASAR', subGroup: 'A. GERAKAN BERJALAN KE BERJALAN', no: 2, name: 'GANTI LANGKAH', minScore: 15, maxScore: 35 },
    { id: `${prefix}_3`, categoryGroup: 'PBB_DASAR', subGroup: 'A. GERAKAN BERJALAN KE BERJALAN', no: 3, name: belokLabel, minScore: 15, maxScore: 35 },
    { id: `${prefix}_4`, categoryGroup: 'PBB_DASAR', subGroup: 'A. GERAKAN BERJALAN KE BERJALAN', no: 4, name: 'LARI MAJU', minScore: 15, maxScore: 35 },
    { id: `${prefix}_5`, categoryGroup: 'PBB_DASAR', subGroup: 'A. GERAKAN BERJALAN KE BERJALAN', no: 5, name: 'TIAP-TIAP BANJAR 2X BELOK KANAN', minScore: 15, maxScore: 35 },
    { id: `${prefix}_6`, categoryGroup: 'PBB_DASAR', subGroup: 'A. GERAKAN BERJALAN KE BERJALAN', no: 6, name: 'HORMAT KIRI', minScore: 15, maxScore: 35 },
    { id: `${prefix}_7`, categoryGroup: 'PBB_DASAR', subGroup: 'A. GERAKAN BERJALAN KE BERJALAN', no: 7, name: 'LANGKAH PERLAHAN', minScore: 15, maxScore: 35 },
    { id: `${prefix}_8`, categoryGroup: 'PBB_DASAR', subGroup: 'A. GERAKAN BERJALAN KE BERJALAN', no: 8, name: 'MELINTANG KANAN / KIRI', minScore: 15, maxScore: 35 },
    { id: `${prefix}_9`, categoryGroup: 'PBB_DASAR', subGroup: 'A. GERAKAN BERJALAN KE BERJALAN', no: 9, name: 'HALUAN KANAN / KIRI', minScore: 15, maxScore: 35 },
    { id: `${prefix}_10`, categoryGroup: 'PBB_DASAR', subGroup: 'B. GERAKAN BERPINDAH TEMPAT', no: 10, name: '3 LANGKAH KE DEPAN', minScore: 14, maxScore: 24 },
    { id: `${prefix}_11`, categoryGroup: 'PBB_DASAR', subGroup: 'B. GERAKAN BERPINDAH TEMPAT', no: 11, name: '4 LANGKAH KE BELAKANG', minScore: 14, maxScore: 24 },
    { id: `${prefix}_12`, categoryGroup: 'PBB_DASAR', subGroup: 'C. GERAKAN DI TEMPAT', no: 12, name: 'ISTIRAHAT DI TEMPAT', minScore: 8, maxScore: 18 },
    { id: `${prefix}_13`, categoryGroup: 'PBB_DASAR', subGroup: 'C. GERAKAN DI TEMPAT', no: 13, name: 'SIKAP SEMPURNA', minScore: 8, maxScore: 18 },
    { id: `${prefix}_14`, categoryGroup: 'PBB_DASAR', subGroup: 'C. GERAKAN DI TEMPAT', no: 14, name: 'HORMAT', minScore: 8, maxScore: 18 },
    { id: `${prefix}_15`, categoryGroup: 'PBB_DASAR', subGroup: 'C. GERAKAN DI TEMPAT', no: 15, name: 'SETENGAH LENCANG KANAN / KIRI', minScore: 8, maxScore: 18 },
    { id: `${prefix}_16`, categoryGroup: 'PBB_DASAR', subGroup: 'C. GERAKAN DI TEMPAT', no: 16, name: 'HADAP KANAN', minScore: 8, maxScore: 18 },
    { id: `${prefix}_17`, categoryGroup: 'PBB_DASAR', subGroup: 'C. GERAKAN DI TEMPAT', no: 17, name: 'LENCANG DEPAN', minScore: 8, maxScore: 18 },
    { id: `${prefix}_18`, categoryGroup: 'PBB_DASAR', subGroup: 'C. GERAKAN DI TEMPAT', no: 18, name: 'BERHITUNG', minScore: 8, maxScore: 18 },
    { id: `${prefix}_19`, categoryGroup: 'PBB_DASAR', subGroup: 'C. GERAKAN DI TEMPAT', no: 19, name: 'HADAP KIRI', minScore: 8, maxScore: 18 },
    { id: `${prefix}_20`, categoryGroup: 'PBB_DASAR', subGroup: 'C. GERAKAN DI TEMPAT', no: 20, name: 'HADAP SERONG KANAN', minScore: 8, maxScore: 18 },
    { id: `${prefix}_21`, categoryGroup: 'PBB_DASAR', subGroup: 'C. GERAKAN DI TEMPAT', no: 21, name: 'PERIKSA KERAPIHAN', minScore: 15, maxScore: 25 },
    { id: `${prefix}_22`, categoryGroup: 'PBB_DASAR', subGroup: 'C. GERAKAN DI TEMPAT', no: 22, name: 'HADAP SERONG KIRI', minScore: 8, maxScore: 18 },
    { id: `${prefix}_23`, categoryGroup: 'PBB_DASAR', subGroup: 'C. GERAKAN DI TEMPAT', no: 23, name: 'BALIK KANAN', minScore: 8, maxScore: 18 },
    { id: `${prefix}_24`, categoryGroup: 'PBB_DASAR', subGroup: 'C. GERAKAN DI TEMPAT', no: 24, name: 'JALAN DI TEMPAT', minScore: 8, maxScore: 18 },
    { id: `${prefix}_25`, categoryGroup: 'PBB_DASAR', subGroup: 'D. GERAKAN BUBAR', no: 25, name: 'BUBAR', minScore: 15, maxScore: 25 },
    { id: 'ss_v1', categoryGroup: 'VARIASI_FORMASI', subGroup: 'E. VARIASI / FORMASI (20%)', no: 1, name: 'KEINDAHAN GERAKAN', minScore: 21, maxScore: 30 },
    { id: 'ss_v2', categoryGroup: 'VARIASI_FORMASI', subGroup: 'E. VARIASI / FORMASI (20%)', no: 2, name: 'KEKOMPAKAN', minScore: 21, maxScore: 30 },
    { id: 'ss_v3', categoryGroup: 'VARIASI_FORMASI', subGroup: 'E. VARIASI / FORMASI (20%)', no: 3, name: 'KESULITAN GERAKAN', minScore: 31, maxScore: 40 },
    { id: 'ss_v4', categoryGroup: 'VARIASI_FORMASI', subGroup: 'E. VARIASI / FORMASI (20%)', no: 4, name: 'UNSUR PBB MURNI', minScore: 31, maxScore: 40 },
    { id: 'ss_v5', categoryGroup: 'VARIASI_FORMASI', subGroup: 'E. VARIASI / FORMASI (20%)', no: 5, name: 'KEKREATIFAN', minScore: 21, maxScore: 30 },
    { id: 'ss_v6', categoryGroup: 'VARIASI_FORMASI', subGroup: 'E. VARIASI / FORMASI (20%)', no: 6, name: 'ETIKA', minScore: 21, maxScore: 30 },
    { id: 'ss_d1', categoryGroup: 'DANTON', no: 1, name: 'SIKAP / POSTUR', minScore: 5, maxScore: 15 },
    { id: 'ss_d2', categoryGroup: 'DANTON', no: 2, name: 'CARA MEMBERIKAN INSTRUKSI (LAGAM)', minScore: 10, maxScore: 20 },
    { id: 'ss_d3', categoryGroup: 'DANTON', no: 3, name: 'KETEPATAN PEMBERIAN ABA-ABA', minScore: 15, maxScore: 25 },
    { id: 'ss_d4', categoryGroup: 'DANTON', no: 4, name: 'PENGUASAAN LAPANGAN', minScore: 15, maxScore: 25 },
    { id: 'ss_d5', categoryGroup: 'DANTON', no: 5, name: 'INTONASI / INTERVAL PEMBERIAN ABA-ABA', minScore: 5, maxScore: 15 },
  ];
}

// ABA-ABA PBB PENGGALANG SMP/MTs (No. 3 = 2X BELOK KANAN)
export const CRITERIA_SMP: ScoreCriterion[] = buildUpperLevelCriteria('smp', '2X BELOK KANAN');

// ABA-ABA PBB PENEGAK SMA/SMK/MA (No. 3 = 2X BELOK KIRI)
export const CRITERIA_SMA: ScoreCriterion[] = buildUpperLevelCriteria('sma', '2X BELOK KIRI');

// Backward-compatible alias & legacy IDs (`sd_17`, `sd_18`, `ss_1`..`ss_28`) for existing database rows
export const CRITERIA_SMP_SMA: ScoreCriterion[] = CRITERIA_SMP;

const LEGACY_PBB_CRITERIA: ScoreCriterion[] = [
  { id: 'sd_17', categoryGroup: 'PBB_DASAR', no: 17, name: '4 LANGKAH KE KIRI', minScore: 16, maxScore: 26 },
  { id: 'sd_18', categoryGroup: 'PBB_DASAR', no: 18, name: '3 LANGKAH KE KANAN', minScore: 16, maxScore: 26 },
  ...Array.from({ length: 28 }, (_, i) => ({
    id: `ss_${i + 1}`,
    categoryGroup: 'PBB_DASAR' as const,
    no: i + 1,
    name: `PBB_${i + 1}`,
    minScore: 7,
    maxScore: 35,
  })),
];

export function getCriteriaForLevel(level: SchoolLevel): ScoreCriterion[] {
  if (level === 'SD') return CRITERIA_SD;
  if (level === 'SMP') return CRITERIA_SMP;
  return CRITERIA_SMA;
}

const ALL_CRITERIA_MAP = new Map<string, ScoreCriterion>(
  [...LEGACY_PBB_CRITERIA, ...CRITERIA_SD, ...CRITERIA_SMP, ...CRITERIA_SMA].map((c) => [c.id, c])
);

const PENALTY_MAP = new Map<string, PenaltyRule>(LKBB_PENALTY_RULES.map((p) => [p.id, p]));

export function getCriterionMeta(criterionId: string): ScoreCriterion | undefined {
  return ALL_CRITERIA_MAP.get(criterionId);
}

export function getPenaltyMeta(criterionId: string): PenaltyRule | undefined {
  return PENALTY_MAP.get(criterionId);
}

export function calculatePenaltyPoints(penaltyUnits: Record<string, number>): number {
  return LKBB_PENALTY_RULES.reduce(
    (sum, rule) => sum + (penaltyUnits[rule.id] || 0) * rule.pointsPerUnit,
    0
  );
}

export function getJudgeSummary(
  criteriaList: ScoreCriterion[],
  judgeScores: Record<string, number>
): { pbb: number; variasi: number; danton: number; rawTotal: number; filledCount: number } {
  let pbb = 0;
  let variasi = 0;
  let danton = 0;
  let filledCount = 0;

  for (const c of criteriaList) {
    const val = judgeScores[c.id];
    if (typeof val === 'number' && !Number.isNaN(val) && val > 0) {
      filledCount += 1;
      if (c.categoryGroup === 'PBB_DASAR') pbb += val;
      else if (c.categoryGroup === 'VARIASI_FORMASI') variasi += val;
      else if (c.categoryGroup === 'DANTON') danton += val;
    }
  }

  return { pbb, variasi, danton, rawTotal: pbb + variasi + danton, filledCount };
}
