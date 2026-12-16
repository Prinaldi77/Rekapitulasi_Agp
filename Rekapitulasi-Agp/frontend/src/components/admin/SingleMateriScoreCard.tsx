'use client';

import React from 'react';
import { FileCheck2, FileSpreadsheet } from 'lucide-react';
import { SchoolLevel } from '@/lib/dynamicStore';
import { ADMIN_RUBRIC_ITEMS, MateriLombaType } from '@/lib/scoringCriteria';
import { Badge, Button, Card } from '@/components/ui';

function getMateriDescription(materi: MateriLombaType, jenjang: SchoolLevel): string {
  const speed = jenjang === 'SD' ? '0,7s' : jenjang === 'SMP' ? '0,5s' : '0,3s';
  switch (materi) {
    case 'BANK_SOAL':
      return '4 Orang/Regu • 100 Soal Pilihan Ganda (Google Form, estafet 10 menit: 2+2+3+3 menit). Gunakan tombol "Import Excel / Google Form" di kanan atas untuk mengisi seluruh peserta sekaligus.';
    case 'ADMINISTRASI':
      return 'Centang kelengkapan 7 berkas wajib pendaftaran di Amplop Kabinet Airmail No. 310.';
    case 'PARADE_SEMAPHORE':
      return '8 Orang/Basis (pengirim min. 3 regu/sangga) • Musik Panitia 4 Menit (Etika, Kreativitas, Keindahan, Ketepatan, Kesulitan & Kekompakan Kostum).';
    case 'FASHION_SHOW':
      return '2 Orang/Basis • Kreasi Busana Daur Ulang Tema Pahlawan Pendidikan (Penyisihan TikTok @kiranicrew_ & Grand Final Live 3 Basis Terbaik).';
    case 'MORSE':
    case 'SEMAPHORE':
      return `2 Orang/Regu • Video Proyektor 10 Huruf Acak (Kecepatan ${speed} • Salin 1 Menit).`;
    default:
      return 'Masukkan akumulasi nilai akhir sesuai Juklak AGP IV 2027 SMKN 1 Soreang.';
  }
}

export function SingleMateriScoreCard({
  materi,
  jenjang,
  singleScore,
  adminChecks,
  isSaving,
  onAdminCheckToggle,
  onSingleScoreChange,
  onOpenExcelModal,
  onSubmit,
}: {
  materi: MateriLombaType;
  jenjang: SchoolLevel;
  singleScore: number;
  adminChecks: Record<string, boolean>;
  isSaving: boolean;
  onAdminCheckToggle: (itemId: string) => void;
  onSingleScoreChange: (value: number) => void;
  onOpenExcelModal: () => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  const badgeText =
    materi === 'ADMINISTRASI'
      ? 'PERIODE I • AMPLOP AIRMAIL NO. 310'
      : materi === 'BANK_SOAL'
      ? 'GOOGLE FORM • BISA IMPORT EXCEL MASSAL'
      : 'SINGLE SCORE ENTRY • JUKLAK AGP';

  return (
    <form onSubmit={onSubmit}>
      <Card className="p-8 sm:p-10 space-y-6 text-center" hoverGlow={false}>
        <div className="space-y-1.5">
          <Badge variant="info">{badgeText}</Badge>
          <h3 className="text-base font-medium text-[#ffffff] uppercase tracking-wider mt-2">
            Nilai Materi {materi.replace('_', ' ')}
          </h3>
          <p className="text-xs text-[#C8D6EA] max-w-xl mx-auto">
            {getMateriDescription(materi, jenjang)}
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
                      onChange={() => onAdminCheckToggle(item.id)}
                      className="accent-[#E89B00] w-4 h-4 rounded cursor-pointer"
                    />
                    <span>{item.label}</span>
                  </div>
                  <span className="font-mono font-bold text-[#E89B00]">+{item.points} PTS</span>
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
            onChange={(e) => onSingleScoreChange(Number(e.target.value))}
            className="w-full text-center py-5 rounded-[12px] bg-[#071121] border border-[#1E3A63] focus:border-[#E89B00] text-[#ffffff] font-mono font-bold text-4xl outline-none transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {materi === 'BANK_SOAL' && (
            <Button
              type="button"
              variant="outline"
              onClick={onOpenExcelModal}
              className="gap-2"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#E89B00]" />
              <span>Import Excel Google Form</span>
            </Button>
          )}
          <Button variant="primary" type="submit" className="min-w-[240px]" isLoading={isSaving}>
            Simpan Nilai {materi.replace('_', ' ')} ({singleScore} PTS)
          </Button>
        </div>
      </Card>
    </form>
  );
}
