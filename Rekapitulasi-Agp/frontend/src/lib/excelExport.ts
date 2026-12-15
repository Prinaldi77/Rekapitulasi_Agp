import * as XLSX from 'xlsx';

export interface MasterRecapExportRow {
  rank?: number;
  noTampil: string;
  teamName: string;
  schoolName: string;
  gender?: string;
  lkbbPbb: number;
  lkbbFavor: number;
  lkbbDanton: number;
  penaltyTotal?: number;
  lkbbTotal: number;
  bankSoal: number | null;
  semaphore: number | null;
  morse: number | null;
  miniPionering: number | null;
  kebersihan: number | null;
  fashionShow: number | null;
  administrasi: number | null;
  fotoEkspresi?: number | null;
  materiTotal: number;
}

export function exportMasterRekapExcel(jenjang: string, rows: MasterRecapExportRow[]) {
  const lkbbSheetRows = rows.map((r, idx) => ({
    'Peringkat': r.rank ?? idx + 1,
    'No Tampil': r.noTampil,
    'Nama Regu': r.teamName,
    'Pangkalan / Sekolah': r.schoolName,
    'Putra/Putri': r.gender || '-',
    'PBB Dasar': r.lkbbPbb,
    'Variasi Formasi': r.lkbbFavor,
    'Danton': r.lkbbDanton,
    'Penalti': r.penaltyTotal ?? 0,
    'Total LKBB': r.lkbbTotal,
  }));

  const materiSheetRows = rows.map((r, idx) => ({
    'No': idx + 1,
    'No Tampil': r.noTampil,
    'Nama Regu': r.teamName,
    'Pangkalan / Sekolah': r.schoolName,
    'Bank Soal': r.bankSoal ?? 0,
    'Semaphore': r.semaphore ?? 0,
    'Morse': r.morse ?? 0,
    'Parade Semaphore': r.miniPionering ?? 0,
    'Kebersihan': r.kebersihan ?? 0,
    'Fashion Show': r.fashionShow ?? 0,
    'Administrasi': r.administrasi ?? 0,
    'Foto Kreasi': r.fotoEkspresi ?? 0,
    'Total Materi': r.materiTotal,
    'Total Keseluruhan':
      r.lkbbTotal + r.materiTotal + (r.fashionShow ?? 0) + (r.administrasi ?? 0) + (r.fotoEkspresi ?? 0),
  }));

  const wb = XLSX.utils.book_new();
  const wsLkbb = XLSX.utils.json_to_sheet(lkbbSheetRows);
  wsLkbb['!cols'] = [
    { wch: 10 },
    { wch: 12 },
    { wch: 24 },
    { wch: 28 },
    { wch: 12 },
    { wch: 12 },
    { wch: 15 },
    { wch: 12 },
    { wch: 10 },
    { wch: 14 },
  ];
  XLSX.utils.book_append_sheet(wb, wsLkbb, `LKBB_${jenjang}`);

  const wsMateri = XLSX.utils.json_to_sheet(materiSheetRows);
  wsMateri['!cols'] = [
    { wch: 6 },
    { wch: 12 },
    { wch: 24 },
    { wch: 28 },
    { wch: 12 },
    { wch: 12 },
    { wch: 10 },
    { wch: 14 },
    { wch: 12 },
    { wch: 13 },
    { wch: 13 },
    { wch: 12 },
    { wch: 14 },
    { wch: 18 },
  ];
  XLSX.utils.book_append_sheet(wb, wsMateri, `Materi_${jenjang}`);

  const dateTag = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `Rekap_Master_AGP_${jenjang}_${dateTag}.xlsx`);
}
