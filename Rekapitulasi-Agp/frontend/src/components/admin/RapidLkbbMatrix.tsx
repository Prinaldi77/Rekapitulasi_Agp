'use client';

import React, { useState, useRef, useMemo, useCallback, useEffect } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eraser,
  Printer,
  RotateCcw,
  Save,
  Sparkles,
  Zap,
} from 'lucide-react';
import { Button, Badge, ScoreStepper } from '@/components/ui';
import {
  JudgeNumber,
  LKBB_PENALTY_RULES,
  ScoreCriterion,
  calculatePenaltyPoints,
  getJudgeSummary,
} from '@/lib/scoringCriteria';

export type MatrixScoresState = Record<JudgeNumber, Record<string, number>>;
type FlowDirection = 'vertical' | 'horizontal';
type RowFilter = 'all' | 'incomplete' | 'outlier';

const OUTLIER_SPREAD_THRESHOLD = 8;

interface MatrixCellInputProps {
  value: number | undefined;
  minScore: number;
  maxScore: number;
  autoAdvance: boolean;
  isOutlier: boolean;
  inputRef: (el: HTMLInputElement | null) => void;
  onCommit: (val: number | undefined) => void;
  onAutoAdvance: () => void;
  onArrowNav: (key: string) => void;
  ariaLabel: string;
}

const MatrixCellInput: React.FC<MatrixCellInputProps> = ({
  value,
  minScore,
  maxScore,
  autoAdvance,
  isOutlier,
  inputRef,
  onCommit,
  onAutoAdvance,
  onArrowNav,
  ariaLabel,
}) => {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState<string>(value !== undefined && value > 0 ? String(value) : '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!focused) {
      setDraft(value !== undefined && value > 0 ? String(value) : '');
      setErrorMsg(null);
    }
  }, [value, focused]);

  const maxDigits = String(maxScore).length;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = e.target.value.replace(/[^0-9]/g, '').slice(0, maxDigits);
    setDraft(cleaned);

    if (cleaned === '') {
      setErrorMsg(null);
      onCommit(undefined);
      return;
    }

    const num = parseInt(cleaned, 10);
    if (Number.isNaN(num)) return;

    if (num >= minScore && num <= maxScore) {
      setErrorMsg(null);
      onCommit(num);
      // Auto-advance once operator finishes typing full digit length of a valid score
      if (autoAdvance && cleaned.length >= maxDigits) {
        requestAnimationFrame(() => {
          onAutoAdvance();
        });
      }
    } else if (cleaned.length >= maxDigits || num > maxScore) {
      setErrorMsg(`${minScore}–${maxScore}`);
    } else {
      setErrorMsg(null);
    }
  };

  const handleBlur = () => {
    setFocused(false);
    if (draft.trim() === '') {
      setErrorMsg(null);
      onCommit(undefined);
      return;
    }
    const num = parseInt(draft, 10);
    if (Number.isNaN(num) || num < minScore || num > maxScore) {
      setErrorMsg(`Harus ${minScore}–${maxScore}`);
      // Keep invalid value highlighted instead of silently writing a wrong score
      return;
    }
    setErrorMsg(null);
    onCommit(num);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const num = parseInt(draft, 10);
      if (draft === '' || (!Number.isNaN(num) && num >= minScore && num <= maxScore)) {
        setErrorMsg(null);
        onCommit(draft === '' ? undefined : num);
        onAutoAdvance();
      } else {
        setErrorMsg(`Harus ${minScore}–${maxScore}`);
      }
      return;
    }

    if (
      e.key === 'ArrowDown' ||
      e.key === 'ArrowUp' ||
      (e.key === 'ArrowLeft' && e.currentTarget.selectionStart === 0) ||
      (e.key === 'ArrowRight' && e.currentTarget.selectionStart === draft.length)
    ) {
      e.preventDefault();
      onArrowNav(e.key);
    }
  };

  const hasError = Boolean(errorMsg);
  const isFilled = value !== undefined && value >= minScore && value <= maxScore;

  return (
    <div className="relative flex flex-col items-center">
      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        aria-label={ariaLabel}
        value={draft}
        placeholder="·"
        onFocus={(e) => {
          setFocused(true);
          e.currentTarget.select();
        }}
        onChange={handleChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className={`w-16 h-9 text-center rounded-[8px] font-mono text-sm font-bold outline-none transition-all border ${
          hasError
            ? 'bg-rose-950/70 border-rose-500 text-rose-300 ring-1 ring-rose-500/40'
            : isOutlier && isFilled
            ? 'bg-amber-950/40 border-amber-400/80 text-amber-200 focus:border-[#E89B00]'
            : isFilled
            ? 'bg-[#071121] border-[#25487A] text-[#E89B00] focus:border-[#E89B00] focus:bg-[#082B24]'
            : 'bg-[#071121] border-[#1E3A63] text-white/70 focus:border-[#E89B00] focus:text-white'
        }`}
      />
      {errorMsg && (
        <span className="mt-0.5 text-[10px] font-mono font-bold text-rose-400 whitespace-nowrap">
          {errorMsg}
        </span>
      )}
    </div>
  );
};

interface RapidLkbbMatrixProps {
  criteriaList: ScoreCriterion[];
  matrixScores: MatrixScoresState;
  penaltyUnits: Record<string, number>;
  isSaving: boolean;
  hasNextParticipant: boolean;
  onScoreChange: (juri: JudgeNumber, criterionId: string, val: number | undefined) => void;
  onResetJudge: (juri: JudgeNumber) => void;
  onPenaltyChange: (ruleId: string, unitCount: number) => void;
  onFillDemoMid: () => void;
  onSaveAll: (advanceNext: boolean) => void;
  onPrintPdf: (juri: JudgeNumber) => void;
}

export default function RapidLkbbMatrix({
  criteriaList,
  matrixScores,
  penaltyUnits,
  isSaving,
  hasNextParticipant,
  onScoreChange,
  onResetJudge,
  onPenaltyChange,
  onFillDemoMid,
  onSaveAll,
  onPrintPdf,
}: RapidLkbbMatrixProps) {
  const [flowDirection, setFlowDirection] = useState<FlowDirection>('vertical');
  const [autoAdvance, setAutoAdvance] = useState<boolean>(true);
  const [rowFilter, setRowFilter] = useState<RowFilter>('all');
  const [showPenalties, setShowPenalties] = useState<boolean>(true);

  const cellRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const makeCellKey = (juri: JudgeNumber, criterionId: string) => `${juri}:${criterionId}`;

  const j1Sum = useMemo(() => getJudgeSummary(criteriaList, matrixScores[1]), [criteriaList, matrixScores]);
  const j2Sum = useMemo(() => getJudgeSummary(criteriaList, matrixScores[2]), [criteriaList, matrixScores]);
  const j3Sum = useMemo(() => getJudgeSummary(criteriaList, matrixScores[3]), [criteriaList, matrixScores]);
  const totalPenalty = useMemo(() => calculatePenaltyPoints(penaltyUnits), [penaltyUnits]);

  const combinedRaw = j1Sum.rawTotal + j2Sum.rawTotal + j3Sum.rawTotal;
  const combinedGrandTotal = Math.max(0, combinedRaw - totalPenalty);
  const combinedWeighted = useMemo(() => {
    const pbb = j1Sum.pbb + j2Sum.pbb + j3Sum.pbb;
    const vaf = j1Sum.variasi + j2Sum.variasi + j3Sum.variasi;
    const dan = j1Sum.danton + j2Sum.danton + j3Sum.danton;
    return Math.max(0, Number((pbb * 0.7 + vaf * 0.2 + dan * 0.1 - totalPenalty).toFixed(1)));
  }, [j1Sum, j2Sum, j3Sum, totalPenalty]);

  // Row analysis for outliers and completeness
  const rowStats = useMemo(() => {
    const map = new Map<
      string,
      { filledCount: number; spread: number; isOutlier: boolean; outOfRangeCount: number }
    >();
    criteriaList.forEach((c) => {
      const vals: number[] = [];
      let outOfRangeCount = 0;
      ([1, 2, 3] as JudgeNumber[]).forEach((j) => {
        const v = matrixScores[j][c.id];
        if (typeof v === 'number' && !Number.isNaN(v) && v > 0) {
          if (v < c.minScore || v > c.maxScore) outOfRangeCount += 1;
          else vals.push(v);
        }
      });
      const spread = vals.length >= 2 ? Math.max(...vals) - Math.min(...vals) : 0;
      map.set(c.id, {
        filledCount: vals.length,
        spread,
        isOutlier: vals.length >= 2 && spread >= OUTLIER_SPREAD_THRESHOLD,
        outOfRangeCount,
      });
    });
    return map;
  }, [criteriaList, matrixScores]);

  const outlierCount = useMemo(
    () => Array.from(rowStats.values()).filter((r) => r.isOutlier).length,
    [rowStats]
  );

  const incompleteCount = useMemo(
    () => Array.from(rowStats.values()).filter((r) => r.filledCount < 3).length,
    [rowStats]
  );

  const visibleCriteria = useMemo(() => {
    if (rowFilter === 'incomplete') {
      return criteriaList.filter((c) => (rowStats.get(c.id)?.filledCount ?? 0) < 3);
    }
    if (rowFilter === 'outlier') {
      return criteriaList.filter((c) => rowStats.get(c.id)?.isOutlier);
    }
    return criteriaList;
  }, [criteriaList, rowFilter, rowStats]);

  const focusCell = useCallback((juri: JudgeNumber, criterionId: string) => {
    const el = cellRefs.current[makeCellKey(juri, criterionId)];
    if (el) {
      el.focus();
      el.select();
    }
  }, []);

  const handleAutoAdvance = useCallback(
    (juri: JudgeNumber, rowIdx: number) => {
      if (flowDirection === 'vertical') {
        const nextRow = visibleCriteria[rowIdx + 1];
        if (nextRow) {
          focusCell(juri, nextRow.id);
        } else if (juri < 3 && visibleCriteria[0]) {
          // Move to top of next judge sheet automatically
          focusCell((juri + 1) as JudgeNumber, visibleCriteria[0].id);
        }
      } else {
        if (juri < 3) {
          focusCell((juri + 1) as JudgeNumber, visibleCriteria[rowIdx].id);
        } else {
          const nextRow = visibleCriteria[rowIdx + 1];
          if (nextRow) {
            focusCell(1, nextRow.id);
          }
        }
      }
    },
    [flowDirection, visibleCriteria, focusCell]
  );

  const handleArrowNav = useCallback(
    (juri: JudgeNumber, rowIdx: number, key: string) => {
      if (key === 'ArrowDown') {
        const nextRow = visibleCriteria[rowIdx + 1];
        if (nextRow) focusCell(juri, nextRow.id);
      } else if (key === 'ArrowUp') {
        const prevRow = visibleCriteria[rowIdx - 1];
        if (prevRow) focusCell(juri, prevRow.id);
      } else if (key === 'ArrowRight') {
        if (juri < 3) focusCell((juri + 1) as JudgeNumber, visibleCriteria[rowIdx].id);
      } else if (key === 'ArrowLeft') {
        if (juri > 1) focusCell((juri - 1) as JudgeNumber, visibleCriteria[rowIdx].id);
      }
    },
    [visibleCriteria, focusCell]
  );

  // Group tracking for visual dividers
  let lastGroup = '';
  let lastSubGroup = '';

  const totalCells = criteriaList.length * 3;
  const totalFilled = j1Sum.filledCount + j2Sum.filledCount + j3Sum.filledCount;
  const fillPct = totalCells > 0 ? Math.round((totalFilled / totalCells) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Control Toolbar for Rapid Numpad Entry */}
      <div className="rounded-[14px] bg-[#071121] border border-[#1E3A63] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8EA4C4] mr-1">
            Arah Ketik:
          </span>
          <button
            type="button"
            onClick={() => setFlowDirection('vertical')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer ${
              flowDirection === 'vertical'
                ? 'bg-[#E89B00] text-[#0B1930]'
                : 'bg-[#112340] text-[#C8D6EA] border border-[#1E3A63] hover:text-white'
            }`}
          >
            <ArrowDown className="w-3.5 h-3.5" />
            <span>Per Kertas Juri (↓)</span>
          </button>
          <button
            type="button"
            onClick={() => setFlowDirection('horizontal')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer ${
              flowDirection === 'horizontal'
                ? 'bg-[#E89B00] text-[#0B1930]'
                : 'bg-[#112340] text-[#C8D6EA] border border-[#1E3A63] hover:text-white'
            }`}
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span>Per Gerakan (→)</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoAdvance((v) => !v)}
            title="Otomatis pindah ke kotak berikutnya setelah 2 digit valid diketik"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors cursor-pointer ${
              autoAdvance
                ? 'bg-[#162E52] border-[#E89B00]/60 text-[#E89B00]'
                : 'bg-[#112340] border-[#1E3A63] text-[#8EA4C4]'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Auto-Lompat 2 Digit: {autoAdvance ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick audit filter pills */}
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#112340] border border-[#1E3A63]">
            <button
              type="button"
              onClick={() => setRowFilter('all')}
              className={`px-2.5 py-1 rounded text-[11px] font-mono font-semibold cursor-pointer ${
                rowFilter === 'all' ? 'bg-[#162E52] text-white' : 'text-[#8EA4C4] hover:text-white'
              }`}
            >
              Semua ({criteriaList.length})
            </button>
            <button
              type="button"
              onClick={() => setRowFilter('incomplete')}
              className={`px-2.5 py-1 rounded text-[11px] font-mono font-semibold cursor-pointer ${
                rowFilter === 'incomplete'
                  ? 'bg-[#E89B00] text-[#0B1930]'
                  : 'text-[#C8D6EA] hover:text-white'
              }`}
            >
              Kosong ({incompleteCount})
            </button>
            <button
              type="button"
              onClick={() => setRowFilter('outlier')}
              className={`px-2.5 py-1 rounded text-[11px] font-mono font-semibold cursor-pointer ${
                rowFilter === 'outlier'
                  ? 'bg-amber-400 text-[#0B1930]'
                  : outlierCount > 0
                  ? 'text-amber-300 hover:text-amber-200'
                  : 'text-[#8EA4C4]'
              }`}
            >
              Selisih ≥{OUTLIER_SPREAD_THRESHOLD} ({outlierCount})
            </button>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onFillDemoMid}
            className="gap-1.5 text-xs"
            title="Isi nilai tengah otomatis (untuk uji coba cepat)"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#E89B00]" />
            <span>Simulasi Nilai Tengah</span>
          </Button>
        </div>
      </div>

      {/* Progress Strip across 3 Judges */}
      <div className="rounded-[12px] bg-[#112340] border border-[#1E3A63] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
          <span className="text-[#C8D6EA]">
            PROGRES 3 JURI:{' '}
            <strong className="text-[#E89B00]">
              {totalFilled}/{totalCells} SEL ({fillPct}%)
            </strong>
          </span>
          <span className={j1Sum.filledCount === criteriaList.length ? 'text-emerald-300' : 'text-[#8EA4C4]'}>
            J1: {j1Sum.filledCount}/{criteriaList.length}
          </span>
          <span className={j2Sum.filledCount === criteriaList.length ? 'text-emerald-300' : 'text-[#8EA4C4]'}>
            J2: {j2Sum.filledCount}/{criteriaList.length}
          </span>
          <span className={j3Sum.filledCount === criteriaList.length ? 'text-emerald-300' : 'text-[#8EA4C4]'}>
            J3: {j3Sum.filledCount}/{criteriaList.length}
          </span>
          {outlierCount > 0 && (
            <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
              <AlertTriangle className="w-3.5 h-3.5" />
              {outlierCount} baris selisih tinggi antar juri
            </span>
          )}
        </div>
        <div className="w-full sm:w-44 h-2 rounded-full bg-[#071121] overflow-hidden border border-[#1E3A63]">
          <div
            className="h-full bg-[#E89B00] transition-all duration-200"
            style={{ width: `${fillPct}%` }}
          />
        </div>
      </div>

      {/* 3-Judge Side-by-Side Rapid Matrix Table */}
      <div className="rounded-[16px] border border-[#1E3A63] bg-[#112340] overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse min-w-[720px]">
          <thead className="sticky top-0 z-20 bg-[#071121] border-b border-[#1E3A63]">
            <tr>
              <th className="py-3 px-3 text-[11px] font-mono font-bold text-[#8EA4C4] w-11 text-center">
                NO
              </th>
              <th className="py-3 px-3 text-[11px] font-mono font-bold text-white uppercase tracking-wider">
                Kriteria / Gerakan Aba-Aba
              </th>
              <th className="py-3 px-2 text-[11px] font-mono font-bold text-[#8EA4C4] text-center w-20">
                RENTANG
              </th>
              {([1, 2, 3] as JudgeNumber[]).map((j) => {
                const jSum = j === 1 ? j1Sum : j === 2 ? j2Sum : j3Sum;
                const done = jSum.filledCount === criteriaList.length;
                return (
                  <th key={j} className="py-2.5 px-2 text-center w-24">
                    <div className="flex flex-col items-center gap-0.5">
                      <div className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[#E89B00]">
                        <span>JURI {j}</span>
                        {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono text-[#C8D6EA]">{jSum.rawTotal} pt</span>
                        <button
                          type="button"
                          onClick={() => onResetJudge(j)}
                          title={`Kosongkan nilai Juri ${j}`}
                          className="text-[#8EA4C4] hover:text-rose-400 transition-colors cursor-pointer"
                        >
                          <Eraser className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </th>
                );
              })}
              <th className="py-3 px-3 text-[11px] font-mono font-bold text-[#8EA4C4] text-center w-32">
                VALIDASI
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#1E3A63]">
            {visibleCriteria.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-xs font-mono text-[#8EA4C4]">
                  Tidak ada baris yang cocok dengan filter aktif.{' '}
                  <button
                    type="button"
                    onClick={() => setRowFilter('all')}
                    className="text-[#E89B00] underline cursor-pointer ml-1"
                  >
                    Tampilkan semua baris
                  </button>
                </td>
              </tr>
            ) : (
              visibleCriteria.map((item, rowIdx) => {
                const showGroupHeader = item.categoryGroup !== lastGroup;
                lastGroup = item.categoryGroup;

                const showSubGroup = item.subGroup && item.subGroup !== lastSubGroup;
                if (item.subGroup) lastSubGroup = item.subGroup;

                const stat = rowStats.get(item.id) ?? {
                  filledCount: 0,
                  spread: 0,
                  isOutlier: false,
                  outOfRangeCount: 0,
                };

                const groupLabel =
                  item.categoryGroup === 'PBB_DASAR'
                    ? '01 / GERAKAN PBB DASAR (BOBOT 70%)'
                    : item.categoryGroup === 'VARIASI_FORMASI'
                    ? '02 / VARIASI & FORMASI (BOBOT 20%)'
                    : '03 / KOMANDAN PELETON — DANTON (BOBOT 10%)';

                return (
                  <React.Fragment key={item.id}>
                    {showGroupHeader && (
                      <tr className="bg-[#071121]">
                        <td
                          colSpan={7}
                          className="py-2 px-4 text-xs font-mono font-bold text-[#E89B00] tracking-wider border-y border-[#1E3A63]"
                        >
                          {groupLabel}
                        </td>
                      </tr>
                    )}
                    {showSubGroup && (
                      <tr className="bg-[#162E52]">
                        <td
                          colSpan={7}
                          className="py-1.5 px-4 text-[11px] font-mono font-semibold text-[#8EA4C4] uppercase"
                        >
                          {item.subGroup}
                        </td>
                      </tr>
                    )}

                    <tr
                      className={`transition-colors ${
                        stat.isOutlier
                          ? 'bg-amber-950/20 hover:bg-amber-950/30'
                          : 'hover:bg-[#162E52]'
                      }`}
                    >
                      <td className="py-2 px-3 text-center font-mono text-xs text-[#8EA4C4] font-semibold">
                        {item.no}
                      </td>
                      <td className="py-2 px-3">
                        <div className="text-xs sm:text-sm font-medium text-white leading-snug">
                          {item.name}
                        </div>
                      </td>
                      <td className="py-2 px-2 text-center font-mono text-xs text-[#C8D6EA]">
                        {item.minScore}–{item.maxScore}
                      </td>

                      {([1, 2, 3] as JudgeNumber[]).map((j) => (
                        <td key={j} className="py-1.5 px-2 text-center">
                          <MatrixCellInput
                            value={matrixScores[j][item.id]}
                            minScore={item.minScore}
                            maxScore={item.maxScore}
                            autoAdvance={autoAdvance}
                            isOutlier={stat.isOutlier}
                            inputRef={(el) => {
                              cellRefs.current[makeCellKey(j, item.id)] = el;
                            }}
                            onCommit={(val) => onScoreChange(j, item.id, val)}
                            onAutoAdvance={() => handleAutoAdvance(j, rowIdx)}
                            onArrowNav={(key) => handleArrowNav(j, rowIdx, key)}
                            ariaLabel={`Nilai Juri ${j} untuk ${item.name}`}
                          />
                        </td>
                      ))}

                      <td className="py-2 px-3 text-center">
                        {stat.isOutlier ? (
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-[10px] font-mono font-bold text-amber-300"
                            title="Selisih antar juri cukup besar. Pastikan bukan salah ketik angka terbalik."
                          >
                            <AlertTriangle className="w-3 h-3" />
                            Selisih {stat.spread}
                          </span>
                        ) : stat.filledCount === 3 ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Lengkap
                          </span>
                        ) : (
                          <span className="text-[11px] font-mono text-[#8EA4C4]">
                            {stat.filledCount}/3
                          </span>
                        )}
                      </td>
                    </tr>
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Accordion Group 4: Pengurangan Nilai / Penalti LKBB */}
      <div className="rounded-[16px] overflow-hidden bg-[#112340] key-card border border-rose-500/30">
        <button
          type="button"
          onClick={() => setShowPenalties((p) => !p)}
          className="w-full bg-[#071121] px-5 py-3.5 flex justify-between items-center text-xs font-mono font-semibold text-[#ffffff] hover:bg-[#1E3A63] transition-colors cursor-pointer border-b border-[#1E3A63]"
        >
          <span className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <span>04 / PENGURANGAN NILAI (PENALTI JUKLAK AGP)</span>
            <Badge variant="danger">-{totalPenalty} PTS</Badge>
          </span>
          <span className="text-[#C8D6EA]">
            {showPenalties ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {showPenalties && (
          <div className="p-5 space-y-3.5 divide-y divide-[#1E3A63]">
            {LKBB_PENALTY_RULES.map((rule) => {
              const count = penaltyUnits[rule.id] || 0;
              const deduction = count * rule.pointsPerUnit;
              return (
                <div
                  key={rule.id}
                  className="pt-3.5 first:pt-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5 pr-2">
                    <h4 className="text-xs sm:text-sm font-medium text-[#ffffff]">{rule.label}</h4>
                    <p className="text-xs text-[#8EA4C4]">{rule.description}</p>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                    <span className="text-xs font-mono text-rose-400 font-semibold">
                      {deduction > 0 ? `-${deduction} PTS` : '0 PTS'}
                    </span>
                    <ScoreStepper
                      minScore={0}
                      maxScore={rule.maxUnits}
                      value={count}
                      onChange={(newVal) => onPenaltyChange(rule.id, newVal)}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Sticky Bottom Summary & Save Actions */}
      <div className="sticky bottom-3 z-20 rounded-[16px] bg-[#071121]/95 backdrop-blur-md border border-[#E89B00]/40 p-5 shadow-2xl flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#C8D6EA]">
            <span>
              J1: <strong className="text-white">{j1Sum.rawTotal}</strong>
            </span>
            <span>+</span>
            <span>
              J2: <strong className="text-white">{j2Sum.rawTotal}</strong>
            </span>
            <span>+</span>
            <span>
              J3: <strong className="text-white">{j3Sum.rawTotal}</strong>
            </span>
            <span>−</span>
            <span>
              PENALTI: <strong className="text-rose-400">{totalPenalty}</strong>
            </span>
            <span>=</span>
            <span className="px-2.5 py-0.5 rounded bg-[#162E52] border border-[#E89B00]/50 text-[#E89B00] font-bold text-sm">
              TOTAL MURNI: {combinedGrandTotal} PTS
            </span>
            <span className="text-[#8EA4C4]">
              (Bobot 70/20/10: <strong className="text-white">{combinedWeighted}</strong>)
            </span>
          </div>
          <p className="text-[11px] font-mono text-[#8EA4C4]">
            Tips: Ketik 2 digit di Numpad untuk auto-lompat • Panah ← ↑ → ↓ untuk pindah sel • Simpan akan mengirim semua juri yang terisi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center rounded-lg border border-[#1E3A63] bg-[#112340] p-0.5">
            {([1, 2, 3] as JudgeNumber[]).map((j) => (
              <button
                key={j}
                type="button"
                onClick={() => onPrintPdf(j)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-mono text-[#C8D6EA] hover:text-[#E89B00] hover:bg-[#071121] transition-colors cursor-pointer"
                title={`Cetak Lembar Pembina Juri ${j} (PDF)`}
              >
                <Printer className="w-3 h-3" />
                <span>PDF J{j}</span>
              </button>
            ))}
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => onSaveAll(false)}
            disabled={isSaving}
            className="gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? 'Menyimpan...' : 'Simpan Regu Ini'}</span>
          </Button>

          {hasNextParticipant && (
            <Button
              type="button"
              variant="primary"
              onClick={() => onSaveAll(true)}
              disabled={isSaving}
              isLoading={isSaving}
              className="gap-1.5"
            >
              <span>Simpan &amp; Regu Berikutnya</span>
              <RotateCcw className="w-3.5 h-3.5 hidden" />
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
