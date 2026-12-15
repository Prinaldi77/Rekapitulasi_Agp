'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Search,
  ScanLine,
  FileSpreadsheet,
  Download,
  FileCheck2,
  CheckCircle2,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { SchoolLevel } from '@/lib/dynamicStore';
import { supabase } from '@/lib/supabase';
import { printLembarPenilaianDetailPDF } from '@/lib/pdf';
import { fetchLeaderboardFromApi, submitScoresToApi } from '@/lib/api';
import { exportMasterRekapExcel } from '@/lib/excelExport';
import { Card, Button, Input, Badge, Modal, Toast } from '@/components/ui';
import { useDebounce } from '@/lib/useDebounce';
import ScoreOcrUploader from '@/components/ScoreOcrUploader';
import RapidLkbbMatrix, { MatrixScoresState } from '@/components/admin/RapidLkbbMatrix';
import ExcelScoreModal, { ParticipantOption } from '@/components/admin/ExcelScoreModal';
import {
  ADMIN_RUBRIC_ITEMS,
  JudgeNumber,
  LKBB_PENALTY_RULES,
  MateriLombaType,
  calculatePenaltyPoints,
  getCriteriaForLevel,
  getJudgeSummary,
} from '@/lib/scoringCriteria';

const EMPTY_MATRIX = (): MatrixScoresState => ({ 1: {}, 2: {}, 3: {} });

export default function RapidScoreEntryPage() {
  const [materi, setMateri] = useState<MateriLombaType>('LKBB');
  const [jenjang, setJenjang] = useState<SchoolLevel>('SMA');
  const [genderRegu, setGenderRegu] = useState<'PUTERA' | 'PUTERI'>('PUTERA');
  const [noPeserta, setNoPeserta] = useState('SMA-01');
  const [namaSekolah, setNamaSekolah] = useState('SMAN 1 KOTA BANDUNG');
  const [namaTim, setNamaTim] = useState('PASBRATA UTAMA');
  const [selectedParticipantId, setSelectedParticipantId] = useState<string>('');

  // Participant Search & List Sidebar
  const [participants, setParticipants] = useState<ParticipantOption[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 250);

  // 3-Judge Matrix state for LKBB + Penalties
  const [matrixScores, setMatrixScores] = useState<MatrixScoresState>(EMPTY_MATRIX);
  const [penaltyUnits, setPenaltyUnits] = useState<Record<string, number>>({});

  // Single Numeric Score state for non-LKBB materi
  const [singleScore, setSingleScore] = useState<number>(85);
  const [adminChecks, setAdminChecks] = useState<Record<string, boolean>>({
    adm_formulir: true,
    adm_kwitansi: true,
    adm_kta: true,
    adm_bpjs: true,
    adm_mandat: true,
    adm_izin: true,
    adm_bumbung: true,
  });

  // UI & Modal states
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackType, setFeedbackType] = useState<'success' | 'error' | 'info'>('info');
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isExcelModalOpen, setIsExcelModalOpen] = useState(false);
  const [isOcrModalOpen, setIsOcrModalOpen] = useState(false);
  const [ocrTargetJudge, setOcrTargetJudge] = useState<JudgeNumber>(1);

  const criteriaList = useMemo(() => getCriteriaForLevel(jenjang), [jenjang]);

  const draftStorageKey = `agp_matrix_${materi}_${jenjang}_${genderRegu}_${noPeserta.trim().toUpperCase()}`;

  // Fetch participants on mount
  useEffect(() => {
    const fetchParticipants = async () => {
      try {
        const { data } = await supabase
          .from('participants')
          .select('id, participant_no, team_name, school_name, category:categories(level)')
          .order('show_number', { ascending: true });

        if (data && data.length > 0) {
          const list = data as unknown as ParticipantOption[];
          setParticipants(list);
          // Sync initial selected participant if matches default
          const first = list[0];
          setSelectedParticipantId(first.id);
          setNoPeserta(first.participant_no);
          setNamaTim(first.team_name);
          setNamaSekolah(first.school_name);
          if (first.category?.level) setJenjang(first.category.level as SchoolLevel);
        } else {
          const fallback: ParticipantOption[] = [
            { id: 'p_sma1', participant_no: 'SMA-01', team_name: 'PASBRATA UTAMA', school_name: 'SMAN 1 KOTA BANDUNG', category: { level: 'SMA' } },
            { id: 'p_smp1', participant_no: 'SMP-01', team_name: 'PASKIBRA SMP 1', school_name: 'SMPN 1 KOTA BANDUNG', category: { level: 'SMP' } },
            { id: 'p_sd1', participant_no: 'SD-01', team_name: 'TUNAS BANGSA', school_name: 'SDN 1 KOTA BANDUNG', category: { level: 'SD' } },
          ];
          setParticipants(fallback);
          setSelectedParticipantId(fallback[0].id);
        }
      } catch (err) {
        console.error('Error fetching participants:', err);
      }
    };
    fetchParticipants();
  }, []);

  // Load saved scores from Supabase first, then overlay unsaved localStorage draft if present
  useEffect(() => {
    let active = true;

    const loadParticipantScores = async () => {
      const nextMatrix: MatrixScoresState = EMPTY_MATRIX();
      const nextPenalties: Record<string, number> = {};
      let dbSingleScore: number | null = null;

      if (selectedParticipantId && !selectedParticipantId.startsWith('p_')) {
        try {
          const { data } = await supabase
            .from('scores')
            .select('criterion_id, juri_number, score_value')
            .eq('participant_id', selectedParticipantId);

          if (data && active) {
            data.forEach((row: any) => {
              const cid = String(row.criterion_id || '');
              const juri = Number(row.juri_number) as JudgeNumber;
              const val = Number(row.score_value ?? 0);

              if (cid.startsWith('pen_')) {
                const rule = LKBB_PENALTY_RULES.find((r) => r.id === cid);
                if (rule && rule.pointsPerUnit > 0) {
                  nextPenalties[cid] = Math.round(val / rule.pointsPerUnit);
                }
              } else if (cid === materi && materi !== 'LKBB') {
                dbSingleScore = val;
              } else if (juri === 1 || juri === 2 || juri === 3) {
                nextMatrix[juri][cid] = val;
              }
            });
          }
        } catch {
          // Ignore DB read fallback cleanly
        }
      }

      if (!active) return;

      // Overlay localStorage draft if any
      const rawDraft = typeof window !== 'undefined' ? localStorage.getItem(draftStorageKey) : null;
      if (rawDraft) {
        try {
          const parsed = JSON.parse(rawDraft);
          if (parsed.matrixScores) {
            ([1, 2, 3] as JudgeNumber[]).forEach((j) => {
              nextMatrix[j] = { ...nextMatrix[j], ...(parsed.matrixScores[j] || {}) };
            });
          }
          if (parsed.penaltyUnits) {
            Object.assign(nextPenalties, parsed.penaltyUnits);
          }
          if (parsed.singleScore !== undefined && dbSingleScore === null) {
            dbSingleScore = parsed.singleScore;
          }
        } catch {
          // ignore corrupted draft
        }
      }

      setMatrixScores(nextMatrix);
      setPenaltyUnits(nextPenalties);
      if (dbSingleScore !== null) {
        setSingleScore(dbSingleScore);
      } else if (materi === 'ADMINISTRASI') {
        setSingleScore(100);
        setAdminChecks({
          adm_formulir: true,
          adm_kwitansi: true,
          adm_kta: true,
          adm_bpjs: true,
          adm_mandat: true,
          adm_izin: true,
          adm_bumbung: true,
        });
      } else {
        setSingleScore(85);
      }
    };

    loadParticipantScores();
    return () => {
      active = false;
    };
  }, [selectedParticipantId, draftStorageKey, materi]);

  const persistDraft = useCallback(
    (nextMatrix: MatrixScoresState, nextPenalties: Record<string, number>, nextSingle: number) => {
      if (typeof window === 'undefined') return;
      try {
        localStorage.setItem(
          draftStorageKey,
          JSON.stringify({
            matrixScores: nextMatrix,
            penaltyUnits: nextPenalties,
            singleScore: nextSingle,
            updatedAt: new Date().toISOString(),
          })
        );
      } catch {
        // ignore quota error
      }
    },
    [draftStorageKey]
  );

  const handleMatrixScoreChange = useCallback(
    (juri: JudgeNumber, criterionId: string, val: number | undefined) => {
      setMatrixScores((prev) => {
        const nextJudge = { ...prev[juri] };
        if (val === undefined) {
          delete nextJudge[criterionId];
        } else {
          nextJudge[criterionId] = val;
        }
        const nextMatrix: MatrixScoresState = { ...prev, [juri]: nextJudge };
        persistDraft(nextMatrix, penaltyUnits, singleScore);
        return nextMatrix;
      });
    },
    [penaltyUnits, singleScore, persistDraft]
  );

  const handleResetJudge = useCallback(
    (juri: JudgeNumber) => {
      setMatrixScores((prev) => {
        const nextMatrix: MatrixScoresState = { ...prev, [juri]: {} };
        persistDraft(nextMatrix, penaltyUnits, singleScore);
        return nextMatrix;
      });
      setFeedbackType('info');
      setFeedback(`Nilai Juri ${juri} untuk ${noPeserta} dikosongkan.`);
    },
    [noPeserta, penaltyUnits, singleScore, persistDraft]
  );

  const handlePenaltyChange = useCallback(
    (ruleId: string, unitCount: number) => {
      setPenaltyUnits((prev) => {
        const nextPen = { ...prev, [ruleId]: Math.max(0, unitCount) };
        persistDraft(matrixScores, nextPen, singleScore);
        return nextPen;
      });
    },
    [matrixScores, singleScore, persistDraft]
  );

  const handleSingleScoreChange = useCallback(
    (value: number) => {
      setSingleScore(value);
      persistDraft(matrixScores, penaltyUnits, value);
    },
    [matrixScores, penaltyUnits, persistDraft]
  );

  const handleAdminCheckToggle = useCallback(
    (itemId: string) => {
      setAdminChecks((prev) => {
        const next = { ...prev, [itemId]: !prev[itemId] };
        const sum = ADMIN_RUBRIC_ITEMS.reduce(
          (acc, item) => acc + (next[item.id] ? item.points : 0),
          0
        );
        handleSingleScoreChange(sum);
        return next;
      });
    },
    [handleSingleScoreChange]
  );

  const handleFillDemoMid = useCallback(() => {
    const filled: Record<string, number> = {};
    criteriaList.forEach((c) => {
      filled[c.id] = Math.floor((c.minScore + c.maxScore) / 2);
    });
    const nextMatrix: MatrixScoresState = {
      1: { ...filled },
      2: { ...filled },
      3: { ...filled },
    };
    setMatrixScores(nextMatrix);
    setPenaltyUnits({});
    persistDraft(nextMatrix, {}, singleScore);
    setFeedbackType('info');
    setFeedback('Seluruh sel Juri 1–3 diisi nilai tengah simulasi.');
  }, [criteriaList, singleScore, persistDraft]);

  const filteredParticipants = useMemo(() => {
    const q = (debouncedSearchQuery || '').toLowerCase();
    return participants.filter((p) => {
      const teamName = (p.team_name || '').toLowerCase();
      const schoolName = (p.school_name || '').toLowerCase();
      const partNo = (p.participant_no || '').toLowerCase();
      return teamName.includes(q) || schoolName.includes(q) || partNo.includes(q);
    });
  }, [participants, debouncedSearchQuery]);

  const currentParticipantIndex = useMemo(
    () => filteredParticipants.findIndex((p) => p.participant_no === noPeserta),
    [filteredParticipants, noPeserta]
  );

  const nextParticipant = useMemo(() => {
    if (currentParticipantIndex >= 0 && currentParticipantIndex + 1 < filteredParticipants.length) {
      return filteredParticipants[currentParticipantIndex + 1];
    }
    return null;
  }, [filteredParticipants, currentParticipantIndex]);

  const selectParticipant = useCallback((p: ParticipantOption) => {
    setSelectedParticipantId(p.id);
    setNoPeserta(p.participant_no);
    setNamaTim(p.team_name);
    setNamaSekolah(p.school_name);
    if (p.category?.level) setJenjang(p.category.level as SchoolLevel);
    setFeedback(null);
  }, []);

  const ensureParticipantId = async (): Promise<string> => {
    const normalizedNo = noPeserta.trim().toUpperCase();
    const { data: part } = await supabase
      .from('participants')
      .select('id')
      .eq('participant_no', normalizedNo)
      .limit(1)
      .maybeSingle();

    if (part?.id) return part.id;

    const { data: cat } = await supabase
      .from('categories')
      .select('id')
      .eq('level', jenjang)
      .limit(1)
      .maybeSingle();

    const categoryId = cat?.id || 'c1111111-1111-1111-1111-111111111111';
    const { data: newPart, error: partErr } = await supabase
      .from('participants')
      .insert({
        participant_no: normalizedNo,
        team_name: namaTim.trim(),
        school_name: namaSekolah.trim(),
        category_id: categoryId,
        show_number: Math.floor(Math.random() * 100) + 1,
      })
      .select('id')
      .single();

    if (partErr || !newPart) {
      throw new Error(partErr?.message || 'Gagal mendaftarkan peserta baru.');
    }
    return newPart.id;
  };

  // Validate & save 3-Judge LKBB Matrix + Penalties
  const handleSaveMatrixAll = async (advanceNext: boolean) => {
    setFeedback(null);

    // 1. Validate out-of-range cells and partial judge columns
    const judgesToSave: JudgeNumber[] = [];
    for (const j of [1, 2, 3] as JudgeNumber[]) {
      const jMap = matrixScores[j];
      const invalidItem = criteriaList.find((c) => {
        const val = jMap[c.id];
        return val !== undefined && (val < c.minScore || val > c.maxScore);
      });
      if (invalidItem) {
        setFeedbackType('error');
        setFeedback(
          `Juri ${j} item #${invalidItem.no} (${invalidItem.name}) di luar rentang ${invalidItem.minScore}–${invalidItem.maxScore}!`
        );
        return;
      }

      const filledCount = criteriaList.filter(
        (c) => typeof jMap[c.id] === 'number' && jMap[c.id] >= c.minScore
      ).length;

      if (filledCount > 0 && filledCount < criteriaList.length) {
        const missingItem = criteriaList.find(
          (c) => jMap[c.id] === undefined || jMap[c.id] < c.minScore
        );
        setFeedbackType('error');
        setFeedback(
          `Kolom Juri ${j} baru terisi ${filledCount}/${criteriaList.length}. Lengkapi dulu (misal #${missingItem?.no} ${missingItem?.name}) atau kosongkan kolom Juri ${j}.`
        );
        return;
      }

      if (filledCount === criteriaList.length) {
        judgesToSave.push(j);
      }
    }

    if (judgesToSave.length === 0) {
      setFeedbackType('error');
      setFeedback('Minimal 1 kolom Juri (38/38 item) harus terisi lengkap sebelum menyimpan.');
      return;
    }

    setIsSaving(true);
    try {
      const participantId = await ensureParticipantId();

      for (const j of judgesToSave) {
        const payload: Record<string, number> = { ...matrixScores[j] };
        // Attach penalties under Juri 1 (so penalties are deducted once per team)
        if (j === 1 || judgesToSave[0] === j) {
          LKBB_PENALTY_RULES.forEach((rule) => {
            payload[rule.id] = (penaltyUnits[rule.id] || 0) * rule.pointsPerUnit;
          });
        }
        const res = await submitScoresToApi(participantId, j, payload);
        if (!res.success) {
          throw new Error(res.message || `Gagal menyimpan nilai Juri ${j}.`);
        }
      }

      if (typeof window !== 'undefined') {
        localStorage.removeItem(draftStorageKey);
      }

      const totalPen = calculatePenaltyPoints(penaltyUnits);
      const totalSaved =
        judgesToSave.reduce((acc, j) => acc + getJudgeSummary(criteriaList, matrixScores[j]).rawTotal, 0) -
        totalPen;

      setFeedbackType('success');
      setFeedback(
        `Tersimpan untuk ${noPeserta} (${judgesToSave.map((j) => `J${j}`).join(', ')}) — Total Murni: ${Math.max(0, totalSaved)} PTS.`
      );

      if (advanceNext && nextParticipant) {
        selectParticipant(nextParticipant);
      }
    } catch (err: any) {
      setFeedbackType('error');
      setFeedback(`Gagal menyimpan nilai: ${err?.message || 'Kesalahan server.'}`);
    } finally {
      setIsSaving(false);
    }
  };

  // Save non-LKBB single score
  const handleSaveSingleMateri = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback(null);
    try {
      const participantId = await ensureParticipantId();
      const result = await submitScoresToApi(participantId, 1, { [materi]: singleScore });
      if (!result.success) throw new Error(result.message);

      if (typeof window !== 'undefined') {
        localStorage.removeItem(draftStorageKey);
      }
      setFeedbackType('success');
      setFeedback(`Nilai ${materi.replace('_', ' ')} (${noPeserta}) tersimpan: ${singleScore} PTS.`);
    } catch (err: any) {
      setFeedbackType('error');
      setFeedback(`Gagal menyimpan nilai: ${err?.message || 'Kesalahan koneksi API.'}`);
    } finally {
      setIsSaving(false);
    }
  };

  // Batch import from Google Form / Excel
  const handleExcelImportConfirm = async (
    targetMateri: Exclude<MateriLombaType, 'LKBB'>,
    entries: { participantId: string; participantNo: string; score: number }[]
  ) => {
    let successCount = 0;
    for (const entry of entries) {
      const res = await submitScoresToApi(entry.participantId, 1, {
        [targetMateri]: entry.score,
      });
      if (res.success) successCount += 1;
    }
    setMateri(targetMateri);
    setFeedbackType('success');
    setFeedback(
      `Import Excel selesai: ${successCount} dari ${entries.length} nilai ${targetMateri.replace('_', ' ')} tersimpan ke database.`
    );
  };

  // Export Master Excel Backup for current Jenjang
  const handleExportMasterExcel = async () => {
    setIsExporting(true);
    try {
      const { data: cat } = await supabase
        .from('categories')
        .select('id')
        .eq('level', jenjang)
        .limit(1)
        .maybeSingle();

      if (!cat?.id) {
        setFeedbackType('error');
        setFeedback(`Kategori jenjang ${jenjang} belum tersedia di database.`);
        return;
      }

      const res = await fetchLeaderboardFromApi(cat.id);
      if (!res.success || !res.data || res.data.length === 0) {
        setFeedbackType('error');
        setFeedback(`Belum ada data nilai untuk diekspor pada jenjang ${jenjang}.`);
        return;
      }

      const exportRows = res.data.map((item: any, idx: number) => ({
        rank: item.rank ?? idx + 1,
        noTampil: item.participantNo || '',
        teamName: item.teamName || '',
        schoolName: item.schoolName || '',
        gender: item.gender || 'PUTERA',
        lkbbPbb: item.pbbTotal || 0,
        lkbbFavor: item.variasiTotal || 0,
        lkbbDanton: item.dantonTotal || 0,
        penaltyTotal: item.penaltyTotal || 0,
        lkbbTotal: item.grandTotal || 0,
        bankSoal: item.bankSoal ?? null,
        semaphore: item.semaphore ?? null,
        morse: item.morse ?? null,
        miniPionering: item.miniPionering ?? null,
        kebersihan: item.kebersihan ?? null,
        fashionShow: item.fashionShow ?? null,
        administrasi: item.administrasi ?? null,
        fotoEkspresi: item.fotoEkspresi ?? null,
        materiTotal: item.materiTotal || 0,
      }));

      exportMasterRekapExcel(jenjang, exportRows);
      setFeedbackType('success');
      setFeedback(`File Rekap_Master_AGP_${jenjang}.xlsx berhasil diunduh.`);
    } catch (err: any) {
      setFeedbackType('error');
      setFeedback(`Gagal ekspor Excel: ${err?.message || 'Terjadi kesalahan.'}`);
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrintPdf = (juri: JudgeNumber) => {
    const sum = getJudgeSummary(criteriaList, matrixScores[juri]);
    printLembarPenilaianDetailPDF({
      jenjang,
      noPeserta: noPeserta.trim().toUpperCase(),
      namaTim,
      namaSekolah,
      juri,
      scores: matrixScores[juri],
      totalPbb: sum.pbb,
      totalVariasi: sum.variasi,
      totalDanton: sum.danton,
      grandTotal: sum.rawTotal,
      criteriaList,
    });
  };

  return (
    <>
      <div className="space-y-6 animate-in fade-in duration-300">
        {/* Top Materi Tabs + Excel Import/Export Action Bar */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 bg-[#112340] p-2.5 rounded-[14px] key-card">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { key: 'LKBB', label: 'LKBB (MATRIX 3 JURI)' },
              { key: 'BANK_SOAL', label: 'BANK SOAL' },
              { key: 'SEMAPHORE', label: 'SEMAPHORE' },
              { key: 'MORSE', label: 'MORSE' },
              { key: 'MINI_PIONERING', label: 'MINI PIONERING' },
              { key: 'KEBERSIHAN', label: 'KEBERSIHAN' },
              { key: 'FASHION_SHOW', label: 'FASHION SHOW' },
              { key: 'ADMINISTRASI', label: 'ADMINISTRASI' },
              { key: 'FOTO_EKSPRESI', label: 'FOTO KREASI' },
            ].map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => setMateri(m.key as MateriLombaType)}
                className={`px-3 py-2 rounded-[8px] text-xs font-mono font-medium transition-all duration-150 cursor-pointer min-h-[36px] ${
                  materi === m.key
                    ? 'bg-[#E89B00] text-[#0B1930] font-semibold shadow-key-btn'
                    : 'text-[#C8D6EA] hover:text-[#ffffff] hover:bg-[#071121]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => setIsExcelModalOpen(true)}
              className="gap-1.5"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Import Excel / Google Form</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleExportMasterExcel}
              isLoading={isExporting}
              className="gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Excel ({jenjang})</span>
            </Button>
          </div>
        </div>

        {/* Split Layout: Participant Sidebar + Active Sheet */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 3 Cols: Participant Queue */}
          <div className="lg:col-span-3 space-y-4">
            <Card className="p-4 space-y-3.5" hoverGlow={false}>
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-mono font-semibold uppercase text-[#ffffff] tracking-wider">
                  Daftar Kontingen ({filteredParticipants.length})
                </h3>
                {nextParticipant && (
                  <button
                    type="button"
                    onClick={() => selectParticipant(nextParticipant)}
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-[#E89B00] hover:underline cursor-pointer"
                  >
                    <span>Berikutnya</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>

              <Input
                placeholder="Cari No / Regu / Sekolah..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="py-2 text-xs"
                icon={<Search className="w-3.5 h-3.5 text-[#8EA4C4]" />}
              />

              <div className="max-h-[420px] overflow-y-auto space-y-2 pr-1">
                {filteredParticipants.length === 0 ? (
                  <p className="text-xs text-[#8EA4C4] text-center py-4 font-mono">
                    TIDAK ADA PESERTA
                  </p>
                ) : (
                  filteredParticipants.map((p) => {
                    const isActive = noPeserta === p.participant_no;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => selectParticipant(p)}
                        className={`w-full text-left p-3 rounded-[10px] border text-xs transition-all flex flex-col gap-0.5 cursor-pointer ${
                          isActive
                            ? 'border-[#E89B00]/70 bg-[#162E52] text-[#ffffff]'
                            : 'border-[#1E3A63] bg-[#071121] hover:bg-[#1E3A63] text-[#C8D6EA] hover:text-[#ffffff]'
                        }`}
                      >
                        <div className="flex justify-between items-center w-full">
                          <span
                            className={`font-mono font-bold ${
                              isActive ? 'text-[#E89B00]' : 'text-[#ffffff]'
                            }`}
                          >
                            {p.participant_no}
                          </span>
                          <Badge variant={isActive ? 'danger' : 'secondary'}>
                            {p.category?.level || jenjang}
                          </Badge>
                        </div>
                        <span className="font-medium truncate text-[#ffffff]">{p.team_name}</span>
                        <span className="text-[11px] text-[#8EA4C4] truncate">
                          {p.school_name}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </Card>

            {/* Compact Secondary OCR Card */}
            {materi === 'LKBB' && (
              <Card className="p-4 space-y-2.5" hoverGlow={false}>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#C8D6EA]">
                    Cadangan Scan Foto
                  </span>
                  <ScanLine className="w-3.5 h-3.5 text-[#8EA4C4]" />
                </div>
                <p className="text-[11px] text-[#8EA4C4] leading-relaxed">
                  Jika ada foto lembar juri di komputer, isi otomatis per kolom juri lalu koreksi di matriks.
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {([1, 2, 3] as JudgeNumber[]).map((j) => (
                    <button
                      key={j}
                      type="button"
                      onClick={() => {
                        setOcrTargetJudge(j);
                        setIsOcrModalOpen(true);
                      }}
                      className="py-1.5 rounded-lg bg-[#071121] border border-[#1E3A63] hover:border-[#E89B00] text-[11px] font-mono font-semibold text-[#C8D6EA] hover:text-[#E89B00] transition-colors cursor-pointer"
                    >
                      Scan J{j}
                    </button>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Right 9 Cols: Participant Header + Rapid Matrix / Single Score */}
          <div className="lg:col-span-9 space-y-5">
            <Card className="p-5 space-y-4" hoverGlow={false}>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#1E3A63]">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-[10px] bg-[#071121] p-1 border border-[#1E3A63]">
                    {(['SD', 'SMP', 'SMA'] as SchoolLevel[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setJenjang(lvl)}
                        className={`px-3 py-1 rounded-[7px] text-xs font-mono font-medium transition-all cursor-pointer ${
                          jenjang === lvl
                            ? 'bg-[#E89B00] text-[#0B1930] font-semibold'
                            : 'text-[#C8D6EA] hover:text-[#ffffff]'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>

                  <div className="inline-flex rounded-[10px] bg-[#071121] p-1 border border-[#1E3A63]">
                    {(['PUTERA', 'PUTERI'] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGenderRegu(g)}
                        className={`px-2.5 py-1 rounded-[7px] text-xs font-mono font-medium transition-all cursor-pointer ${
                          genderRegu === g
                            ? 'bg-[#1E3A63] text-[#E89B00] border border-[#E89B00]/40'
                            : 'text-[#8EA4C4] hover:text-[#ffffff]'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs font-mono text-[#8EA4C4]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#E89B00]" />
                  <span>Auto-draft lokal aktif</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input
                  id="score-noPeserta"
                  label="Nomor Peserta / Dada *"
                  value={noPeserta}
                  onChange={(e) => setNoPeserta(e.target.value)}
                  className="font-mono font-bold"
                />
                <Input
                  id="score-teamName"
                  label="Nama Regu *"
                  value={namaTim}
                  onChange={(e) => setNamaTim(e.target.value)}
                />
                <Input
                  id="score-schoolName"
                  label="Pangkalan / Sekolah *"
                  value={namaSekolah}
                  onChange={(e) => setNamaSekolah(e.target.value)}
                />
              </div>
            </Card>

            {feedback && (
              <Toast
                message={feedback}
                type={
                  feedbackType === 'success'
                    ? 'success'
                    : feedbackType === 'error'
                    ? 'error'
                    : 'info'
                }
                onClose={() => setFeedback(null)}
              />
            )}

            {materi === 'LKBB' ? (
              <RapidLkbbMatrix
                criteriaList={criteriaList}
                matrixScores={matrixScores}
                penaltyUnits={penaltyUnits}
                isSaving={isSaving}
                hasNextParticipant={Boolean(nextParticipant)}
                onScoreChange={handleMatrixScoreChange}
                onResetJudge={handleResetJudge}
                onPenaltyChange={handlePenaltyChange}
                onFillDemoMid={handleFillDemoMid}
                onSaveAll={handleSaveMatrixAll}
                onPrintPdf={handlePrintPdf}
              />
            ) : (
              <form onSubmit={handleSaveSingleMateri}>
                <Card className="p-8 sm:p-10 space-y-6 text-center" hoverGlow={false}>
                  <div className="space-y-1.5">
                    <Badge variant="info">
                      {materi === 'ADMINISTRASI'
                        ? 'PERIODE I • AMPLOP AIRMAIL NO. 310'
                        : materi === 'BANK_SOAL'
                        ? 'GOOGLE FORM • BISA IMPORT EXCEL MASSAL'
                        : 'SINGLE SCORE ENTRY • JUKLAK AGP'}
                    </Badge>
                    <h3 className="text-base font-medium text-[#ffffff] uppercase tracking-wider mt-2">
                      Nilai Materi {materi.replace('_', ' ')}
                    </h3>
                    <p className="text-xs text-[#C8D6EA] max-w-xl mx-auto">
                      {materi === 'BANK_SOAL'
                        ? '4 Orang/Regu • 100 Soal Pilihan Ganda (Google Form, estafet 10 menit: 2+2+3+3 menit). Gunakan tombol "Import Excel / Google Form" di kanan atas untuk mengisi seluruh peserta sekaligus.'
                        : materi === 'ADMINISTRASI'
                        ? 'Centang kelengkapan 7 berkas wajib pendaftaran di Amplop Kabinet Airmail No. 310.'
                        : materi === 'PARADE_SEMAPHORE'
                        ? '8 Orang/Basis (pengirim min. 3 regu/sangga) • Musik Panitia 4 Menit (Etika, Kreativitas, Keindahan, Ketepatan, Kesulitan & Kekompakan Kostum).'
                        : materi === 'FASHION_SHOW'
                        ? '2 Orang/Basis • Kreasi Busana Daur Ulang Tema Pahlawan Pendidikan (Penyisihan TikTok @kiranicrew_ & Grand Final Live 3 Basis Terbaik).'
                        : materi === 'MORSE'
                        ? `2 Orang/Regu • Video Proyektor 10 Huruf Acak (Kecepatan ${jenjang === 'SD' ? '0,7s' : jenjang === 'SMP' ? '0,5s' : '0,3s'} • Salin 1 Menit).`
                        : materi === 'SEMAPHORE'
                        ? `2 Orang/Regu • Video Proyektor 10 Huruf Acak (Kecepatan ${jenjang === 'SD' ? '0,7s' : jenjang === 'SMP' ? '0,5s' : '0,3s'} • Salin 1 Menit).`
                        : 'Masukkan akumulasi nilai akhir sesuai Juklak AGP IV 2027 SMKN 1 Soreang.'}
                    </p>
                  </div>

                  {materi === 'ADMINISTRASI' && (
                    <div className="max-w-xl mx-auto text-left bg-[#071121] border border-[#1E3A63] rounded-[12px] p-4 space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-mono text-[#E89B00] uppercase pb-2 border-b border-[#1E3A63]">
                        <span className="flex items-center gap-1.5">
                          <FileCheck2 className="w-3.5 h-3.5" />
                          Rubrik Kelengkapan Administrasi Regu
                        </span>
                        <span>Maks: 100 PTS</span>
                      </div>
                      {ADMIN_RUBRIC_ITEMS.map((item) => {
                        const checked = !!adminChecks[item.id];
                        return (
                          <label
                            key={item.id}
                            className={`flex items-center justify-between p-2.5 rounded-[8px] border text-xs cursor-pointer transition-all ${
                              checked
                                ? 'bg-[#1E3A63]/30 border-[#E89B00]/50 text-[#ffffff]'
                                : 'bg-[#112340]/50 border-[#1E3A63] text-[#8EA4C4]'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => handleAdminCheckToggle(item.id)}
                                className="accent-[#E89B00] w-4 h-4 rounded cursor-pointer"
                              />
                              <span>{item.label}</span>
                            </div>
                            <span className="font-mono font-bold text-[#E89B00]">
                              +{item.points} PTS
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}

                  <div className="max-w-[220px] mx-auto">
                    <input
                      type="number"
                      required
                      min={0}
                      max={500}
                      value={singleScore}
                      onChange={(e) => handleSingleScoreChange(Number(e.target.value))}
                      className="w-full text-center py-5 rounded-[12px] bg-[#071121] border border-[#1E3A63] focus:border-[#E89B00] text-[#ffffff] font-mono font-bold text-4xl outline-none transition-all"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {materi === 'BANK_SOAL' && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsExcelModalOpen(true)}
                        className="gap-2"
                      >
                        <FileSpreadsheet className="w-4 h-4 text-[#E89B00]" />
                        <span>Import Excel Google Form</span>
                      </Button>
                    )}
                    <Button
                      variant="primary"
                      type="submit"
                      className="min-w-[240px]"
                      isLoading={isSaving}
                    >
                      Simpan Nilai {materi.replace('_', ' ')} ({singleScore} PTS)
                    </Button>
                  </div>
                </Card>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Google Form / Excel Batch Import Modal */}
      <Modal
        isOpen={isExcelModalOpen}
        onClose={() => setIsExcelModalOpen(false)}
        title="Import Nilai Massal dari Excel / CSV (Google Form)"
        size="lg"
      >
        <ExcelScoreModal
          defaultMateri={materi}
          participants={participants}
          onImportConfirm={handleExcelImportConfirm}
          onClose={() => setIsExcelModalOpen(false)}
        />
      </Modal>

      {/* Secondary OCR Scan Modal */}
      <Modal
        isOpen={isOcrModalOpen}
        onClose={() => setIsOcrModalOpen(false)}
        title={`Scan Foto Lembar Juri ${ocrTargetJudge} (AI OCR)`}
        size="lg"
      >
        <ScoreOcrUploader
          criteriaNames={criteriaList.map((c) => c.name)}
          onConfirm={(ocrScores) => {
            const nextJuriMap = { ...matrixScores[ocrTargetJudge] };
            ocrScores.forEach((ocrItem) => {
              const matched = criteriaList.find(
                (c) =>
                  c.name.toLowerCase().includes(ocrItem.criteriaName.toLowerCase()) ||
                  ocrItem.criteriaName.toLowerCase().includes(c.name.toLowerCase())
              );
              if (matched) {
                nextJuriMap[matched.id] = Math.min(
                  Math.max(ocrItem.value, matched.minScore),
                  matched.maxScore
                );
              }
            });
            const nextMatrix: MatrixScoresState = {
              ...matrixScores,
              [ocrTargetJudge]: nextJuriMap,
            };
            setMatrixScores(nextMatrix);
            persistDraft(nextMatrix, penaltyUnits, singleScore);
            setFeedbackType('success');
            setFeedback(
              `${ocrScores.length} nilai Juri ${ocrTargetJudge} diterapkan dari scan. Periksa sel yang disorot sebelum menyimpan.`
            );
            setIsOcrModalOpen(false);
          }}
          onClose={() => setIsOcrModalOpen(false)}
        />
      </Modal>
    </>
  );
}
