import { GroupType } from '../types';

export interface StaticCriterionRule {
  min: number;
  max: number;
  group: GroupType;
}

function buildUpperLevelRanges(prefix: 'smp' | 'sma'): Record<string, StaticCriterionRule> {
  const out: Record<string, StaticCriterionRule> = {};
  for (let i = 1; i <= 9; i++) out[`${prefix}_${i}`] = { min: 15, max: 35, group: 'PBB_DASAR' };
  out[`${prefix}_10`] = { min: 14, max: 24, group: 'PBB_DASAR' };
  out[`${prefix}_11`] = { min: 14, max: 24, group: 'PBB_DASAR' };
  for (let i = 12; i <= 24; i++) {
    out[`${prefix}_${i}`] = i === 21 ? { min: 15, max: 25, group: 'PBB_DASAR' } : { min: 8, max: 18, group: 'PBB_DASAR' };
  }
  out[`${prefix}_25`] = { min: 15, max: 25, group: 'PBB_DASAR' };
  return out;
}

const STATIC_CRITERIA_RANGES: Record<string, StaticCriterionRule> = {
  // SD/MI (Juklak AGP-IV 2027 + legacy sd_17/sd_18)
  sd_1: { min: 15, max: 25, group: 'PBB_DASAR' },
  sd_2: { min: 8, max: 18, group: 'PBB_DASAR' },
  sd_3: { min: 8, max: 18, group: 'PBB_DASAR' },
  sd_4: { min: 15, max: 25, group: 'PBB_DASAR' },
  sd_5: { min: 8, max: 18, group: 'PBB_DASAR' },
  sd_6: { min: 8, max: 18, group: 'PBB_DASAR' },
  sd_7: { min: 8, max: 18, group: 'PBB_DASAR' },
  sd_8: { min: 8, max: 18, group: 'PBB_DASAR' },
  sd_9: { min: 8, max: 18, group: 'PBB_DASAR' },
  sd_10: { min: 8, max: 18, group: 'PBB_DASAR' },
  sd_11: { min: 8, max: 18, group: 'PBB_DASAR' },
  sd_12: { min: 8, max: 18, group: 'PBB_DASAR' },
  sd_13: { min: 8, max: 18, group: 'PBB_DASAR' },
  sd_14: { min: 8, max: 18, group: 'PBB_DASAR' },
  sd_15: { min: 16, max: 26, group: 'PBB_DASAR' },
  sd_16: { min: 16, max: 26, group: 'PBB_DASAR' },
  sd_17: { min: 16, max: 26, group: 'PBB_DASAR' },
  sd_18: { min: 16, max: 26, group: 'PBB_DASAR' },
  sd_19: { min: 15, max: 35, group: 'PBB_DASAR' },
  sd_20: { min: 15, max: 35, group: 'PBB_DASAR' },
  sd_21: { min: 15, max: 35, group: 'PBB_DASAR' },
  sd_22: { min: 10, max: 40, group: 'PBB_DASAR' },
  sd_23: { min: 10, max: 40, group: 'PBB_DASAR' },
  sd_24: { min: 10, max: 40, group: 'PBB_DASAR' },
  sd_25: { min: 10, max: 40, group: 'PBB_DASAR' },
  sd_26: { min: 10, max: 40, group: 'PBB_DASAR' },
  sd_27: { min: 15, max: 25, group: 'PBB_DASAR' },
  sd_v1: { min: 21, max: 30, group: 'VARIASI_FORMASI' },
  sd_v2: { min: 21, max: 30, group: 'VARIASI_FORMASI' },
  sd_v3: { min: 31, max: 40, group: 'VARIASI_FORMASI' },
  sd_v4: { min: 31, max: 40, group: 'VARIASI_FORMASI' },
  sd_v5: { min: 21, max: 30, group: 'VARIASI_FORMASI' },
  sd_v6: { min: 21, max: 30, group: 'VARIASI_FORMASI' },
  sd_d1: { min: 5, max: 15, group: 'DANTON' },
  sd_d2: { min: 10, max: 20, group: 'DANTON' },
  sd_d3: { min: 15, max: 25, group: 'DANTON' },
  sd_d4: { min: 15, max: 25, group: 'DANTON' },
  sd_d5: { min: 5, max: 15, group: 'DANTON' },

  // SMP/MTs & SMA/SMK/MA (Juklak AGP-IV 2027)
  ...buildUpperLevelRanges('smp'),
  ...buildUpperLevelRanges('sma'),

  // Legacy SMP / SMA ss_* IDs
  ss_1: { min: 15, max: 25, group: 'PBB_DASAR' },
  ss_2: { min: 8, max: 18, group: 'PBB_DASAR' },
  ss_3: { min: 8, max: 18, group: 'PBB_DASAR' },
  ss_4: { min: 8, max: 18, group: 'PBB_DASAR' },
  ss_5: { min: 8, max: 18, group: 'PBB_DASAR' },
  ss_6: { min: 8, max: 18, group: 'PBB_DASAR' },
  ss_7: { min: 8, max: 18, group: 'PBB_DASAR' },
  ss_8: { min: 8, max: 18, group: 'PBB_DASAR' },
  ss_9: { min: 15, max: 25, group: 'PBB_DASAR' },
  ss_10: { min: 8, max: 18, group: 'PBB_DASAR' },
  ss_11: { min: 8, max: 18, group: 'PBB_DASAR' },
  ss_12: { min: 8, max: 18, group: 'PBB_DASAR' },
  ss_13: { min: 8, max: 18, group: 'PBB_DASAR' },
  ss_14: { min: 8, max: 18, group: 'PBB_DASAR' },
  ss_15: { min: 14, max: 24, group: 'PBB_DASAR' },
  ss_16: { min: 14, max: 24, group: 'PBB_DASAR' },
  ss_17: { min: 7, max: 27, group: 'PBB_DASAR' },
  ss_18: { min: 7, max: 27, group: 'PBB_DASAR' },
  ss_19: { min: 7, max: 27, group: 'PBB_DASAR' },
  ss_20: { min: 15, max: 35, group: 'PBB_DASAR' },
  ss_21: { min: 15, max: 35, group: 'PBB_DASAR' },
  ss_22: { min: 15, max: 35, group: 'PBB_DASAR' },
  ss_23: { min: 15, max: 35, group: 'PBB_DASAR' },
  ss_24: { min: 15, max: 35, group: 'PBB_DASAR' },
  ss_25: { min: 15, max: 35, group: 'PBB_DASAR' },
  ss_26: { min: 15, max: 35, group: 'PBB_DASAR' },
  ss_27: { min: 15, max: 35, group: 'PBB_DASAR' },
  ss_28: { min: 15, max: 25, group: 'PBB_DASAR' },
  ss_v1: { min: 21, max: 30, group: 'VARIASI_FORMASI' },
  ss_v2: { min: 21, max: 30, group: 'VARIASI_FORMASI' },
  ss_v3: { min: 31, max: 40, group: 'VARIASI_FORMASI' },
  ss_v4: { min: 31, max: 40, group: 'VARIASI_FORMASI' },
  ss_v5: { min: 21, max: 30, group: 'VARIASI_FORMASI' },
  ss_v6: { min: 21, max: 30, group: 'VARIASI_FORMASI' },
  ss_d1: { min: 5, max: 15, group: 'DANTON' },
  ss_d2: { min: 10, max: 20, group: 'DANTON' },
  ss_d3: { min: 15, max: 25, group: 'DANTON' },
  ss_d4: { min: 15, max: 25, group: 'DANTON' },
  ss_d5: { min: 5, max: 15, group: 'DANTON' },
};

const PENALTY_MAX_POINTS: Record<string, number> = {
  pen_dp: 100,
  pen_personel: 2250,
  pen_waktu: 150,
  pen_garis: 150,
  pen_bantuan: 250,
};

const SINGLE_MATERI_MAX: Record<string, number> = {
  BANK_SOAL: 500,
  SEMAPHORE: 100,
  MORSE: 100,
  PARADE_SEMAPHORE: 100,
  MINI_PIONERING: 100,
  KEBERSIHAN: 100,
  FASHION_SHOW: 100,
  ADMINISTRASI: 100,
  FOTO_EKSPRESI: 100,
  BASIS_TERGIAT: 100,
};

export function getStaticCriterionRule(criterionId: string): StaticCriterionRule | undefined {
  return STATIC_CRITERIA_RANGES[criterionId];
}

export function getPenaltyMaxPoints(criterionId: string): number | undefined {
  return PENALTY_MAX_POINTS[criterionId];
}

export function getSingleMateriMax(criterionId: string): number | undefined {
  return SINGLE_MATERI_MAX[criterionId];
}

export function inferCriterionGroup(
  criterionId: string,
  dbGroupMap: Map<string, GroupType>
): GroupType | 'PENALTY' | 'MATERI' | undefined {
  const fromDb = dbGroupMap.get(criterionId);
  if (fromDb) return fromDb;

  const staticRule = STATIC_CRITERIA_RANGES[criterionId];
  if (staticRule) return staticRule.group;

  if (criterionId.startsWith('pen_')) return 'PENALTY';
  if (criterionId in SINGLE_MATERI_MAX) return 'MATERI';
  return undefined;
}
