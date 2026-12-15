'use client';

import React, { useState, useRef, useMemo } from 'react';
import * as XLSX from 'xlsx';
import {
  FileSpreadsheet,
  Upload,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Download,
} from 'lucide-react';
import { Button, Badge } from '@/components/ui';
import { MateriLombaType, SINGLE_MATERI_OPTIONS } from '@/lib/scoringCriteria';

export interface ParticipantOption {
  id: string;
  participant_no: string;
  team_name: string;
  school_name: string;
  category?: { level?: string };
}

interface ParsedExcelRow {
  rowIndex: number;
  rawIdentifier: string;
  rawScoreText: string;
  parsedScore: number | null;
  matchedParticipantId: string;
  matchStatus: 'exact' | 'fuzzy' | 'unmatched';
}

interface ExcelScoreModalProps {
  defaultMateri: MateriLombaType;
  participants: ParticipantOption[];
  onImportConfirm: (
    materi: Exclude<MateriLombaType, 'LKBB'>,
    entries: { participantId: string; participantNo: string; score: number }[]
  ) => Promise<void>;
  onClose: () => void;
}

function normalizeStr(v: string): string {
  return String(v || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

/**
 * Extracts numeric score from raw Google Form or Excel cells (e.g. "85 / 100", "92,5", "88").
 */
function parseScoreValue(raw: unknown): number | null {
  if (typeof raw === 'number' && !Number.isNaN(raw)) return raw;
  const text = String(raw ?? '').trim();
  if (!text) return null;
  // Google Forms often exports "85 / 100" -> take numerator before "/"
  const beforeSlash = text.split('/')[0].replace(',', '.');
  const match = beforeSlash.match(/-?\d+(\.\d+)?/);
  if (!match) return null;
  const num = parseFloat(match[0]);
  return Number.isNaN(num) ? null : num;
}

function findBestParticipantMatch(
  rawIdentifier: string,
  participants: ParticipantOption[]
): { participantId: string; matchStatus: 'exact' | 'fuzzy' | 'unmatched' } {
  const norm = normalizeStr(rawIdentifier);
  if (!norm) return { participantId: '', matchStatus: 'unmatched' };

  // 1. Exact match on participant_no
  const exactNo = participants.find((p) => normalizeStr(p.participant_no) === norm);
  if (exactNo) return { participantId: exactNo.id, matchStatus: 'exact' };

  // 2. Exact match on team_name or school_name
  const exactName = participants.find(
    (p) => normalizeStr(p.team_name) === norm || normalizeStr(p.school_name) === norm
  );
  if (exactName) return { participantId: exactName.id, matchStatus: 'exact' };

  // 3. Fuzzy substring match
  const fuzzy = participants.find((p) => {
    const pNo = normalizeStr(p.participant_no);
    const pTeam = normalizeStr(p.team_name);
    const pSchool = normalizeStr(p.school_name);
    return (
      (pNo && norm.includes(pNo)) ||
      (pTeam && (pTeam.includes(norm) || norm.includes(pTeam))) ||
      (pSchool && (pSchool.includes(norm) || norm.includes(pSchool)))
    );
  });
  if (fuzzy) return { participantId: fuzzy.id, matchStatus: 'fuzzy' };

  return { participantId: '', matchStatus: 'unmatched' };
}

export function downloadGoogleFormTemplateExcel(participants: ParticipantOption[]) {
  const rows = participants.map((p) => ({
    'No Peserta': p.participant_no,
    'Nama Regu': p.team_name,
    'Pangkalan / Sekolah': p.school_name,
    'Jenjang': p.category?.level || 'SMA',
    'Skor': '',
  }));

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [{ wch: 14 }, { wch: 24 }, { wch: 28 }, { wch: 10 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, ws, 'Template_Nilai');
  XLSX.writeFile(wb, 'Template_Import_Nilai_AGP.xlsx');
}

export default function ExcelScoreModal({
  defaultMateri,
  participants,
  onImportConfirm,
  onClose,
}: ExcelScoreModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [targetMateri, setTargetMateri] = useState<Exclude<MateriLombaType, 'LKBB'>>(
    defaultMateri === 'LKBB' ? 'BANK_SOAL' : defaultMateri
  );
  const [fileName, setFileName] = useState<string | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<Record<string, unknown>[]>([]);
  const [identifierCol, setIdentifierCol] = useState<string>('');
  const [scoreCol, setScoreCol] = useState<string>('');
  const [manualOverrides, setManualOverrides] = useState<Record<number, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFile = async (file: File) => {
    setError(null);
    try {
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer, { type: 'array' });
      const firstSheet = wb.SheetNames[0];
      if (!firstSheet) {
        setError('File spreadsheet kosong atau tidak memiliki sheet.');
        return;
      }
      const ws = wb.Sheets[firstSheet];
      const jsonRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' });
      if (jsonRows.length === 0) {
        setError('Tidak ada baris data di dalam file ini.');
        return;
      }

      const detectedHeaders = Object.keys(jsonRows[0]);
      setFileName(file.name);
      setHeaders(detectedHeaders);
      setRawRows(jsonRows);
      setManualOverrides({});

      // Auto-detect likely Identifier and Score columns (Google Form or standard Excel)
      const likelyId =
        detectedHeaders.find((h) =>
          /no\.?\s*peserta|nomor|regu|tim|pangkalan|sekolah|nama/i.test(h)
        ) || detectedHeaders[0];
      const likelyScore =
        detectedHeaders.find((h) => /skor|score|nilai|poin|point|total/i.test(h)) ||
        detectedHeaders[detectedHeaders.length - 1];

      setIdentifierCol(likelyId || '');
      setScoreCol(likelyScore || '');
    } catch (err: any) {
      setError(`Gagal membaca file: ${err?.message || 'Format file tidak didukung.'}`);
    }
  };

  const parsedRows = useMemo<ParsedExcelRow[]>(() => {
    if (!identifierCol || !scoreCol) return [];
    return rawRows.map((row, idx) => {
      const rawIdentifier = String(row[identifierCol] ?? '').trim();
      const rawScoreText = String(row[scoreCol] ?? '').trim();
      const parsedScore = parseScoreValue(row[scoreCol]);

      const overrideId = manualOverrides[idx];
      if (overrideId) {
        return {
          rowIndex: idx,
          rawIdentifier,
          rawScoreText,
          parsedScore,
          matchedParticipantId: overrideId,
          matchStatus: 'exact',
        };
      }

      const match = findBestParticipantMatch(rawIdentifier, participants);
      return {
        rowIndex: idx,
        rawIdentifier,
        rawScoreText,
        parsedScore,
        matchedParticipantId: match.participantId,
        matchStatus: match.matchStatus,
      };
    });
  }, [rawRows, identifierCol, scoreCol, participants, manualOverrides]);

  const validEntries = useMemo(() => {
    const materiMeta = SINGLE_MATERI_OPTIONS.find((m) => m.key === targetMateri);
    const maxAllowed = materiMeta?.maxScore ?? 500;
    return parsedRows
      .filter(
        (r) =>
          r.matchedParticipantId &&
          r.parsedScore !== null &&
          r.parsedScore >= 0 &&
          r.parsedScore <= maxAllowed
      )
      .map((r) => {
        const p = participants.find((pt) => pt.id === r.matchedParticipantId);
        return {
          participantId: r.matchedParticipantId,
          participantNo: p?.participant_no || r.rawIdentifier,
          score: r.parsedScore as number,
        };
      });
  }, [parsedRows, participants, targetMateri]);

  const handleApply = async () => {
    if (validEntries.length === 0) return;
    setIsSubmitting(true);
    try {
      await onImportConfirm(targetMateri, validEntries);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Gagal mengimpor nilai.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 max-h-[80vh] overflow-y-auto pr-1">
      {/* Step 1: Target Materi & Template */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 bg-[#071121] border border-[#1E3A63] rounded-[12px] p-4">
        <div className="space-y-1.5 flex-1">
          <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#E89B00] block">
            Target Materi Lomba
          </label>
          <select
            value={targetMateri}
            onChange={(e) => setTargetMateri(e.target.value as Exclude<MateriLombaType, 'LKBB'>)}
            className="w-full rounded-[8px] bg-[#112340] border border-[#1E3A63] px-3 py-2 text-xs font-mono text-white outline-none focus:border-[#E89B00]"
          >
            {SINGLE_MATERI_OPTIONS.map((opt) => (
              <option key={opt.key} value={opt.key}>
                {opt.label} (Maks {opt.maxScore} PTS)
              </option>
            ))}
          </select>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => downloadGoogleFormTemplateExcel(participants)}
          className="gap-1.5 shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Unduh Template Excel</span>
        </Button>
      </div>

      {/* Step 2: File Dropzone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files?.[0];
          if (f) handleFile(f);
        }}
        onClick={() => fileInputRef.current?.click()}
        className="rounded-[12px] border border-dashed border-[#25487A] hover:border-[#E89B00] bg-[#071121] py-7 px-4 flex flex-col items-center justify-center gap-2.5 cursor-pointer transition-colors"
      >
        <div className="w-11 h-11 rounded-full bg-[#162E52] border border-[#25487A] flex items-center justify-center text-[#E89B00]">
          {fileName ? <FileSpreadsheet className="w-5 h-5" /> : <Upload className="w-5 h-5" />}
        </div>
        <div className="text-center">
          <p className="text-sm font-medium text-white">
            {fileName ? `File dimuat: ${fileName}` : 'Pilih atau seret file Excel / CSV Google Form ke sini'}
          </p>
          <p className="text-xs font-mono text-[#8EA4C4] mt-1">
            Mendukung .xlsx, .xls, dan .csv (format skor &ldquo;85 / 100&rdquo; atau angka langsung otomatis terbaca)
          </p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
        />
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-500/50 text-xs text-rose-200">
          {error}
        </div>
      )}

      {/* Step 3: Column Mapping & Live Match Preview */}
      {headers.length > 0 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-mono uppercase text-[#C8D6EA] block">
                Kolom Identitas (No Peserta / Regu / Sekolah)
              </label>
              <select
                value={identifierCol}
                onChange={(e) => setIdentifierCol(e.target.value)}
                className="w-full rounded-[8px] bg-[#071121] border border-[#1E3A63] px-3 py-2 text-xs text-white outline-none focus:border-[#E89B00]"
              >
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-mono uppercase text-[#C8D6EA] block">
                Kolom Nilai / Skor
              </label>
              <select
                value={scoreCol}
                onChange={(e) => setScoreCol(e.target.value)}
                className="w-full rounded-[8px] bg-[#071121] border border-[#1E3A63] px-3 py-2 text-xs text-white outline-none focus:border-[#E89B00]"
              >
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <div className="flex items-center gap-3">
              <Badge variant="success">{validEntries.length} SIAP SIMPAN</Badge>
              <span className="text-[#8EA4C4]">Total baris file: {parsedRows.length}</span>
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto rounded-[10px] border border-[#1E3A63] bg-[#071121]">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 bg-[#071121] border-b border-[#1E3A63] text-[11px] font-mono text-[#8EA4C4]">
                <tr>
                  <th className="py-2 px-3">Di File</th>
                  <th className="py-2 px-3">Cocokkan Ke Peserta Web</th>
                  <th className="py-2 px-3 text-center">Skor</th>
                  <th className="py-2 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E3A63]">
                {parsedRows.map((row) => (
                  <tr key={row.rowIndex}>
                    <td className="py-2 px-3 text-white font-medium max-w-[160px] truncate">
                      {row.rawIdentifier || '—'}
                    </td>
                    <td className="py-2 px-3">
                      <select
                        value={row.matchedParticipantId}
                        onChange={(e) =>
                          setManualOverrides((prev) => ({
                            ...prev,
                            [row.rowIndex]: e.target.value,
                          }))
                        }
                        className="w-full rounded bg-[#112340] border border-[#1E3A63] px-2 py-1 text-xs text-white outline-none focus:border-[#E89B00]"
                      >
                        <option value="">-- Pilih Manual / Lewati --</option>
                        {participants.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.participant_no} — {p.team_name} ({p.school_name})
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2 px-3 text-center font-mono font-bold text-[#E89B00]">
                      {row.parsedScore !== null ? row.parsedScore : '—'}
                    </td>
                    <td className="py-2 px-3 text-center">
                      {row.matchedParticipantId && row.parsedScore !== null ? (
                        row.matchStatus === 'fuzzy' ? (
                          <span className="inline-flex items-center gap-1 text-amber-300 font-mono text-[11px]">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Mirip
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-emerald-400 font-mono text-[11px]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Cocok
                          </span>
                        )
                      ) : (
                        <span className="inline-flex items-center gap-1 text-rose-400 font-mono text-[11px]">
                          <XCircle className="w-3.5 h-3.5" />
                          Lewati
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex gap-3 pt-2 border-t border-[#1E3A63]">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Batal
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={handleApply}
              disabled={validEntries.length === 0 || isSubmitting}
              isLoading={isSubmitting}
              className="flex-1"
            >
              Simpan {validEntries.length} Nilai ke Database
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
