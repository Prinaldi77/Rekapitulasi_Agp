const fs = require('fs');
const path = require('path');
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  WidthType,
  ShadingType,
  convertInchesToTwip,
} = require('./Rekapitulasi-Agp/node_modules/docx');

const COLOR_PRIMARY = '076653'; // Deep Emerald Brand Color
const COLOR_DARK = '1A202C';    // Charcoal text
const COLOR_MUTED = '4A5568';   // Gray muted text
const COLOR_BG_LIGHT = 'F7FAFC';// Off-white table alt row
const COLOR_ACCENT = 'E3EF26';  // Electric Lime
const COLOR_BORDER = 'CBD5E0';  // Border gray
const COLOR_BOX_BG = 'F0FDF4';  // Soft emerald background for callouts
const FONT_FAMILY = 'Calibri';

// Helper: Paragraph Creator
function p(text = '', options = {}) {
  const {
    bold = false,
    italic = false,
    size = 22, // 11pt default
    color = COLOR_DARK,
    align = AlignmentType.LEFT,
    spaceBefore = 100,
    spaceAfter = 100,
    runs = null,
  } = options;

  let textRuns = [];
  if (runs && Array.isArray(runs)) {
    textRuns = runs.map((r) => {
      if (typeof r === 'string') {
        return new TextRun({ text: r, font: FONT_FAMILY, size: size, color: color });
      }
      return new TextRun({
        text: r.text || '',
        bold: r.bold || false,
        italic: r.italic || false,
        font: FONT_FAMILY,
        size: r.size || size,
        color: r.color || color,
      });
    });
  } else {
    textRuns = [
      new TextRun({
        text,
        bold,
        italic,
        font: FONT_FAMILY,
        size,
        color,
      }),
    ];
  }

  return new Paragraph({
    alignment: align,
    spacing: { before: spaceBefore, after: spaceAfter, line: 276 }, // 1.15 line height
    children: textRuns,
  });
}

// Helper: Bullet Item
function bullet(label, desc) {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { before: 60, after: 60, line: 260 },
    children: [
      new TextRun({ text: label + ': ', bold: true, font: FONT_FAMILY, size: 21, color: COLOR_DARK }),
      new TextRun({ text: desc, font: FONT_FAMILY, size: 21, color: COLOR_DARK }),
    ],
  });
}

// Helper: Heading 1
function h1(title) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 280, after: 120 },
    children: [
      new TextRun({
        text: title,
        bold: true,
        font: FONT_FAMILY,
        size: 30, // 15pt
        color: COLOR_PRIMARY,
      }),
    ],
  });
}

// Helper: Heading 2
function h2(title) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 200, after: 80 },
    children: [
      new TextRun({
        text: title,
        bold: true,
        font: FONT_FAMILY,
        size: 25, // 12.5pt
        color: COLOR_PRIMARY,
      }),
    ],
  });
}

// Helper: Heading 3
function h3(title) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 140, after: 60 },
    children: [
      new TextRun({
        text: title,
        bold: true,
        font: FONT_FAMILY,
        size: 22, // 11pt
        color: COLOR_DARK,
      }),
    ],
  });
}

// Helper: Callout Box
function calloutBox(title, body) {
  const cell = new TableCell({
    shading: { type: ShadingType.CLEAR, fill: COLOR_BOX_BG },
    borders: {
      left: { style: BorderStyle.SINGLE, size: 24, color: COLOR_PRIMARY },
      top: { style: BorderStyle.NONE },
      right: { style: BorderStyle.NONE },
      bottom: { style: BorderStyle.NONE },
    },
    margins: { top: 120, bottom: 120, left: 160, right: 160 },
    children: [
      new Paragraph({
        spacing: { before: 0, after: 40 },
        children: [new TextRun({ text: title, bold: true, font: FONT_FAMILY, size: 21, color: COLOR_PRIMARY })],
      }),
      new Paragraph({
        spacing: { before: 0, after: 0 },
        children: [new TextRun({ text: body, italic: true, font: FONT_FAMILY, size: 20, color: COLOR_MUTED })],
      }),
    ],
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [new TableRow({ children: [cell] })],
  });
}

// Helper: Screenshot Slot Placeholder
function screenshotSlot(label, description) {
  const cell = new TableCell({
    shading: { type: ShadingType.CLEAR, fill: 'F8FAFC' },
    borders: {
      left: { style: BorderStyle.DASHED, size: 8, color: '94A3B8' },
      right: { style: BorderStyle.DASHED, size: 8, color: '94A3B8' },
      top: { style: BorderStyle.DASHED, size: 8, color: '94A3B8' },
      bottom: { style: BorderStyle.DASHED, size: 8, color: '94A3B8' },
    },
    margins: { top: 200, bottom: 200, left: 200, right: 200 },
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 40 },
        children: [
          new TextRun({
            text: `[ TEMPAT TANGKAPAN LAYAR: ${label.toUpperCase()} ]`,
            bold: true,
            font: FONT_FAMILY,
            size: 21,
            color: COLOR_PRIMARY,
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 0 },
        children: [
          new TextRun({
            text: description,
            italic: true,
            font: FONT_FAMILY,
            size: 19,
            color: COLOR_MUTED,
          }),
        ],
      }),
    ],
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [new TableRow({ children: [cell] })],
  });
}

// Helper: Table Cell Generator
function tableCell(text, options = {}) {
  const {
    bold = false,
    isHeader = false,
    align = AlignmentType.LEFT,
    widthPercent = null,
  } = options;

  return new TableCell({
    width: widthPercent ? { size: widthPercent, type: WidthType.PERCENTAGE } : undefined,
    shading: isHeader
      ? { type: ShadingType.CLEAR, fill: COLOR_PRIMARY }
      : options.bgColor
      ? { type: ShadingType.CLEAR, fill: options.bgColor }
      : undefined,
    margins: { top: 100, bottom: 100, left: 120, right: 120 },
    borders: {
      left: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
      right: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
      top: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
    },
    children: [
      new Paragraph({
        alignment: align,
        spacing: { before: 0, after: 0, line: 240 },
        children: [
          new TextRun({
            text,
            bold: isHeader || bold,
            font: FONT_FAMILY,
            size: isHeader ? 21 : 20,
            color: isHeader ? 'FFFFFF' : COLOR_DARK,
          }),
        ],
      }),
    ],
  });
}

async function buildDocx() {
  const doc = new Document({
    styles: {
      default: {
        document: {
          run: {
            font: FONT_FAMILY,
            size: 22,
            color: COLOR_DARK,
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: convertInchesToTwip(1),
              bottom: convertInchesToTwip(1),
              left: convertInchesToTwip(1),
              right: convertInchesToTwip(1),
            },
          },
        },
        children: [
          // ================= COVER / HEADER =================
          p('LAPORAN TUGAS PROJECT', {
            bold: true,
            size: 38, // 19pt
            color: COLOR_PRIMARY,
            align: AlignmentType.CENTER,
            spaceBefore: 100,
            spaceAfter: 60,
          }),
          p('PENGEMBANGAN & PENGAMANAN APLIKASI WEB', {
            bold: true,
            size: 28, // 14pt
            color: COLOR_PRIMARY,
            align: AlignmentType.CENTER,
            spaceBefore: 0,
            spaceAfter: 60,
          }),
          p('Sistem Informasi Rekapitulasi Nilai & Manajemen Arena Terpadu (KIRANI AGP-III)', {
            italic: true,
            size: 22,
            color: COLOR_MUTED,
            align: AlignmentType.CENTER,
            spaceBefore: 0,
            spaceAfter: 200,
          }),

          // Garis pemisah
          p('────────────────────────────────────────────────────────────────────────', {
            align: AlignmentType.CENTER,
            color: COLOR_BORDER,
            size: 18,
            spaceAfter: 200,
          }),

          // ================= POIN 1: IDENTITAS =================
          h1('1. Identitas Mahasiswa'),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  tableCell('Nama Mahasiswa', { bold: true, widthPercent: 30 }),
                  tableCell('Muhamad Prinaldi', { widthPercent: 70 }),
                ],
              }),
              new TableRow({
                children: [
                  tableCell('Nomor Induk Mahasiswa (NIM)', { bold: true }),
                  tableCell('[MASUKKAN_NIM_ANDA]'),
                ],
              }),
              new TableRow({
                children: [
                  tableCell('Kelas', { bold: true }),
                  tableCell('[MASUKKAN_KELAS_ANDA]'),
                ],
              }),
              new TableRow({
                children: [
                  tableCell('Mata Kuliah', { bold: true }),
                  tableCell('Cyber Security (Pra-UTS)'),
                ],
              }),
              new TableRow({
                children: [
                  tableCell('Program Studi / Fakultas', { bold: true }),
                  tableCell('Teknik Informatika / Ilmu Komputer'),
                ],
              }),
              new TableRow({
                children: [
                  tableCell('Dosen Pengampu', { bold: true }),
                  tableCell('[MASUKKAN_NAMA_DOSEN_PENGAMPU]'),
                ],
              }),
            ],
          }),

          p('', { spaceAfter: 160 }),

          // ================= POIN 2: URL APLIKASI AKTIF =================
          h1('2. URL Aplikasi Aktif'),
          p(
            'Aplikasi web telah berhasil dipublikasikan dan beroperasi penuh secara online di lingkungan produksi cloud dengan domain aktif ber-SSL/TLS (HTTPS) yang sah:'
          ),
          bullet(
            'URL Portal Utama (Live Production)',
            'https://www.kiraniagp.my.id (Dapat diakses publik untuk melihat Live Leaderboard, Jadwal Tampil, dan Barak)'
          ),
          bullet(
            'URL Ruang Kendali Panitia (Admin Portal)',
            'https://www.kiraniagp.my.id/login (Akses resmi berbasis otentikasi panitia dan dewan rekap)'
          ),
          bullet(
            'URL Peladen Backend API (Render Cloud)',
            'https://rekapitulasi-agp.onrender.com/health (Layanan API backend dengan status kesehatan aktif)'
          ),

          p('', { spaceAfter: 160 }),

          // ================= POIN 3: URL REPOSITORI GIT =================
          h1('3. URL Repositori Git'),
          p(
            'Seluruh kode sumber (source code) aplikasi dikelola secara transparan dan berkesinambungan melalui repositori Git publik:'
          ),
          bullet('URL Repositori GitHub', 'https://github.com/Prinaldi77/Rekapitulasi_Agp'),
          bullet('Branch Utama Produksi', 'main (Terintegrasi otomatis dengan CI/CD deployment Vercel)'),
          bullet(
            'Dokumentasi README.md',
            'Tersedia lengkap di root repositori mencakup panduan arsitektur, instalasi lokal, konfigurasi variabel lingkungan, dan ringkasan pengujian keamanan.'
          ),

          p('', { spaceAfter: 160 }),

          // ================= POIN 4: AKUN UJI COBA =================
          h1('4. Akun Uji Coba Pengujian (Testing Accounts)'),
          p(
            'Untuk memudahkan Bapak/Ibu Dosen Pengampu dalam menguji fitur otentikasi serta pemisahan hak akses berbasis peran (Role-Based Access Control / RBAC), disediakan 3 akun uji coba resmi yang telah terkonfirmasi pada basis data Supabase Auth:'
          ),

          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  tableCell('No', { isHeader: true, widthPercent: 8, align: AlignmentType.CENTER }),
                  tableCell('Tingkat Peran (Role)', { isHeader: true, widthPercent: 24 }),
                  tableCell('Username / Email', { isHeader: true, widthPercent: 26 }),
                  tableCell('Kata Sandi', { isHeader: true, widthPercent: 18 }),
                  tableCell('Hak Akses & Cakupan Fitur', { isHeader: true, widthPercent: 24 }),
                ],
              }),
              new TableRow({
                children: [
                  tableCell('1', { align: AlignmentType.CENTER }),
                  tableCell('Super Admin (Grand Master)', { bold: true }),
                  tableCell('superadmin@email.com\natau: superadmin'),
                  tableCell('Password123!'),
                  tableCell('Akses penuh sistem: Manajemen User, Penugasan Role, Audit Trail, Backup/Restore data, Konfigurasi Global.'),
                ],
              }),
              new TableRow({
                children: [
                  tableCell('2', { align: AlignmentType.CENTER, bgColor: COLOR_BG_LIGHT }),
                  tableCell('Admin (Master Data)', { bold: true, bgColor: COLOR_BG_LIGHT }),
                  tableCell('admin@email.com\natau: admin', { bgColor: COLOR_BG_LIGHT }),
                  tableCell('Password123!', { bgColor: COLOR_BG_LIGHT }),
                  tableCell('Pengelolaan Master Data: Kontingen Peserta, Kategori Lomba, Barak Istirahat, dan Penjadwalan Arena.', { bgColor: COLOR_BG_LIGHT }),
                ],
              }),
              new TableRow({
                children: [
                  tableCell('3', { align: AlignmentType.CENTER }),
                  tableCell('Operator (PJ Rekap)', { bold: true }),
                  tableCell('operator@email.com\natau: operator'),
                  tableCell('Password123!'),
                  tableCell('Operasional Penilaian: Entri Skor Dewan Juri, Pemindaian OCR Lembar Nilai, Validasi Rekapitulasi, Ekspor Laporan Juara.'),
                ],
              }),
            ],
          }),

          calloutBox(
            'Catatan Kemudahan Akses Login:',
            'Formulir login panitia mendukung fleksibilitas input: Penguji dapat memasukkan alamat email lengkap (misal superadmin@email.com) maupun cukup mengetikkan username singkatnya (misal superadmin).'
          ),

          p('', { spaceAfter: 160 }),

          // ================= POIN 5: PENJELASAN APLIKASI =================
          h1('5. Penjelasan Aplikasi'),

          h2('a. Latar Belakang & Tujuan Aplikasi'),
          p(
            'Kompetisi Lomba Ketangkasan Baris-Berbaris (LKBB) tingkat nasional merupakan ajang perlombaan bergengsi yang melibatkan puluhan kontingen pelajar dari berbagai daerah dengan ratusan kriteria penilaian teknis (PBB Murni, Variasi, Formasi, Komandan Peleton, dan Kostum). Selama ini, proses rekapitulasi nilai mayoritas masih menggunakan lembar manual atau spreadsheet offline yang memiliki risiko kritis:'
          ),
          bullet(
            'Potensi Human-Error',
            'Rumus penjumlahan spreadsheet manual rentan terhapus, salah sel, atau salah memasukkan nilai pembobotan.'
          ),
          bullet(
            'Keterlambatan Distribusi Hasil',
            'Peserta dan official harus menunggu hingga larut malam setelah lomba selesai untuk mengetahui pengumuman juara.'
          ),
          bullet(
            'Isu Transparansi & Sengketa',
            'Ketiadaan jejak audit (audit log) atas perubahan nilai memicu kecurigaan manipulasi data juara.'
          ),
          p(
            'KIRANI AGP-III (Komputasi & Informasi Rekapitulasi Angka Nilai Induk AGP) diciptakan untuk menyelesaikan persoalan tersebut dengan menyediakan platform web terintegrasi yang menghadirkan komputasi rekapitulasi instan, papan skor langsung (Live Leaderboard) untuk publik, manajemen barak istirahat, serta perlindungan keamanan data yang ketat.'
          ),

          h2('b. Fitur Utama Aplikasi'),
          bullet(
            'Autentikasi & Otorisasi RBAC',
            'Pemisahan hak akses ketat antara Super Admin, Pengelola Master Data, dan Operator Entri Nilai menggunakan Supabase Auth dan Next.js Middleware.'
          ),
          bullet(
            'Pengelolaan Data Terpadu (CRUD)',
            'Manajemen lengkap data kontingen peserta, pengaturan jadwal tampil daerah persiapan (DP), pengaturan kapasitas barak sekolah, dan master bobot juri.'
          ),
          bullet(
            'Scoring Engine & Live Leaderboard',
            'Formulir entri skor dengan validasi batas nilai otomatis, kalkulasi total agregat per juri, dan perangkingan live score real-time tanpa reload halaman.'
          ),
          bullet(
            'Pusat Laporan & Ekspor Berkas',
            'Generator otomatis dokumen resmi format PDF mencakup Lembar Rekapitulasi Nilai Akhir, Surat Keputusan (SK) Dewan Juri, serta Sertifikat Juara siap cetak.'
          ),
          bullet(
            'Audit Trail & Jejak Aktivitas',
            'Pencatatan riwayat perubahan nilai secara transparan mencakup timestamp, nama operator, dan nilai sebelum/sesudah perbaikan.'
          ),

          h2('c. Arsitektur & Teknologi yang Digunakan'),
          p(
            'Aplikasi dirancang dengan arsitektur modern berbasis decoupling antara Frontend Serverless, Backend API Service, dan Cloud Managed Database:'
          ),
          bullet(
            'Frontend Framework',
            'Next.js 16.4.5 (App Router, Turbopack, React 19, Tailwind CSS, Framer Motion) yang di-hosting pada Vercel Global Edge Network.'
          ),
          bullet(
            'Backend API Service',
            'Express.js & TypeScript yang berjalan di Render Cloud Web Service (https://rekapitulasi-agp.onrender.com) untuk penanganan layanan OCR dan health monitoring.'
          ),
          bullet(
            'Database & Identity Layer',
            'Supabase PostgreSQL Managed Cloud dengan integrasi Supabase Auth (JWT HttpOnly Session, Row Level Security, bcrypt password hashing).'
          ),
          bullet(
            'Domain & DNS Infrastructure',
            'Fully Qualified Domain Name (FQDN) https://www.kiraniagp.my.id dengan DNS Anycast DomaiNesia dan enkripsi sertifikat SSL/TLS valid (Let\'s Encrypt).'
          ),

          h2('d. Penerapan Keamanan (Cyber Security Implementation)'),
          p(
            'Sebagai pemenuhan standar mata kuliah Cyber Security, aspek keamanan diimplementasikan secara komprehensif pada setiap lapisan aplikasi (Defense-in-Depth):'
          ),
          bullet(
            'Penyimpanan Password Aman',
            'Kata sandi pengguna dienkripsi satu arah menggunakan algoritma hashing adaptif bcrypt dengan salt unik per user via Supabase Auth. Tidak ada password plaintext yang tersimpan di basis data.'
          ),
          bullet(
            'Pencegahan SQL Injection',
            'Interaksi basis data menggunakan PostgREST parameterized queries via Supabase Client SDK, mengeliminasi risiko perakitan query mentah berkarakter injeksi.'
          ),
          bullet(
            'Pencegahan Cross-Site Scripting (XSS)',
            'React 19 secara bawaan melakukan context-aware data escaping pada seluruh DOM rendering, diperkuat pembatasan Content-Security-Policy (CSP).'
          ),
          bullet(
            'Kontrol Akses Berlapis & IDOR Prevention',
            'Next.js Middleware memblokir akses rute /admin/* jika tidak memiliki sesi valid. Pada level basis data, kebijakan PostgreSQL Row Level Security (RLS) memastikan pengguna hanya dapat memodifikasi data sesuai peran mereka.'
          ),
          bullet(
            'Strict CORS Whitelist',
            'Backend Express menolak seluruh permintaan origin asing dan hanya mengizinkan origin resmi https://www.kiraniagp.my.id.'
          ),
          bullet(
            'OWASP HTTP Security Headers',
            'Dikonfigurasi pada next.config.ts: Strict-Transport-Security (HSTS 2 tahun preload), X-Frame-Options: DENY (anti-clickjacking), X-Content-Type-Options: nosniff, Referrer-Policy, dan Content-Security-Policy.'
          ),
          bullet(
            'Zero Secret Leakage',
            'Seluruh kunci API privat dan kredensial database diisolasi di Environment Variables peladen cloud Vercel dan Render. Tidak ada secret yang ter-commit di Git.'
          ),

          p('', { spaceAfter: 160 }),

          // ================= POIN 6: POTENSI SKRIPSI =================
          h1('6. Potensi Pengembangan ke Skripsi'),
          p(
            'KIRANI AGP-III memiliki fondasi arsitektur dan relevansi praktis yang sangat kuat untuk dilanjutkan sebagai topik Tugas Akhir / Skripsi pada tingkat 4:'
          ),
          bullet(
            'Rencana Judul Skripsi',
            'Rancang Bangun Sistem Rekapitulasi Penilaian Kompetisi Nasional Terintegrasi dengan Optical Character Recognition (OCR) dan Audit Trail Kriptografis Berbasis Web'
          ),
          bullet(
            'Rumusan Masalah 1',
            'Bagaimana merancang model pemrosesan citra (Computer Vision & OCR) yang adaptif terhadap variasi tulisan tangan dewan juri pada lembar skor fisik untuk mengotomasi input nilai secara cepat dan akurat?'
          ),
          bullet(
            'Rumusan Masalah 2',
            'Bagaimana mengimplementasikan mekanisme audit trail kriptografis (hash chaining / immutable log) guna menjamin keaslian data nilai rekapitulasi dari potensi modifikasi pihak internal?'
          ),
          bullet(
            'Fitur Lanjutan yang Direncanakan',
            '1. Otomasi OCR Scoring Sheet cerdas berbasis Vision API; 2. Algoritma optimasi alokasi barak (Smart Bin-Packing) berbasis kapasitas dan asal kontingen; 3. Verifikasi sertifikat digital pemenang berbasis QR Code HMAC-SHA256.'
          ),

          p('', { spaceAfter: 160 }),

          // ================= POIN 7: PENGGUNAAN AI AGENT =================
          h1('7. Penggunaan AI Agent'),
          p(
            'Sesuai ketentuan tugas akademik yang mengizinkan pemanfaatan asisten kecerdasan buatan secara transparan dan bertanggung jawab, berikut laporan penggunaan AI Agent:'
          ),
          bullet(
            'Alat AI yang Digunakan',
            'Google Antigravity Agentic Assistant (bertenaga model Gemini 2.5 Flash & Pro).'
          ),
          bullet(
            'Bagian Pekerjaan yang Dibantu',
            '1. Refaktorisasi antarmuka login untuk mengeliminasi pola "AI-slop" dan menghasilkan kartu autentikasi standar industri yang bersih; 2. Pembersihan hardcoded credentials pada login dan modal user; 3. Diagnosis dan perbaikan 15 celah keamanan npm audit (upgrade Next.js 16.4.5 & npm override minimatch); 4. Penyusunan konfigurasi OWASP Security Headers.'
          ),
          bullet(
            'Contoh Prompt Utama 1',
            '"kamu bisa lihat dulu design halaman login, bisakah dibuat lebih clean lagi standart industri gitu aku rasa itu ai-slop dan generic ai dan juga masih ada hardcode di username dan passwordnya"'
          ),
          bullet(
            'Contoh Prompt Utama 2',
            '"hasil npm audit bisa diperbaiki dan jelaskan dulu kesaya cara memperbaikinya bagaimana: 15 vulnerabilities (9 moderate, 5 high, 1 critical)"'
          ),
          bullet(
            'Metode Peninjauan & Verifikasi Mahasiswa',
            'Mahasiswa melakukan peninjauan kode secara mandiri, menguji fungsionalitas formulir di peramban, menjalankan uji kompilasi lokal via "npm run build", memeriksa respons header live via terminal "curl -I", serta memvalidasi skor pemindai independen securityheaders.com dan audit paket npm.'
          ),

          p('', { spaceAfter: 160 }),

          // ================= POIN 8: HASIL SELF-TESTING KEAMANAN =================
          h1('8. Hasil Self-Testing Keamanan'),
          p(
            'Mahasiswa telah melakukan pengujian keamanan mandiri (self-testing) terhadap 5 domain teknis utama, dengan hasil dokumentasi sebagai berikut:'
          ),

          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  tableCell('No', { isHeader: true, widthPercent: 6, align: AlignmentType.CENTER }),
                  tableCell('Skenario Uji', { isHeader: true, widthPercent: 22 }),
                  tableCell('Metode / Alat Uji', { isHeader: true, widthPercent: 22 }),
                  tableCell('Kondisi Awal (Temuan)', { isHeader: true, widthPercent: 24 }),
                  tableCell('Tindakan Perbaikan & Status', { isHeader: true, widthPercent: 26 }),
                ],
              }),
              new TableRow({
                children: [
                  tableCell('1', { align: AlignmentType.CENTER }),
                  tableCell('SQL Injection & XSS pada Form Input', { bold: true }),
                  tableCell('Uji coba payload input:\n\' OR 1=1 --\n<script>alert(1)</script>'),
                  tableCell('Potensi eksekusi jika input digabung secara string concatenation.'),
                  tableCell('Menggunakan parameterized queries PostgREST Supabase SDK dan sanitasi bawaan React JSX.\nStatus: LOLOS (Aman)'),
                ],
              }),
              new TableRow({
                children: [
                  tableCell('2', { align: AlignmentType.CENTER, bgColor: COLOR_BG_LIGHT }),
                  tableCell('Kontrol Akses & IDOR Protection', { bold: true, bgColor: COLOR_BG_LIGHT }),
                  tableCell('Navigasi langsung ke URL internal /admin/* pada jendela incognito tanpa login.', { bgColor: COLOR_BG_LIGHT }),
                  tableCell('Halaman admin berisiko terbuka jika hanya dicek pada sisi visual klien.', { bgColor: COLOR_BG_LIGHT }),
                  tableCell('Penerapan Next.js Middleware guard: Akses tanpa token auth langsung di-redirect ke /login.\nStatus: LOLOS (Aman)', { bgColor: COLOR_BG_LIGHT }),
                ],
              }),
              new TableRow({
                children: [
                  tableCell('3', { align: AlignmentType.CENTER }),
                  tableCell('Autentikasi & Keamanan Sesi', { bold: true }),
                  tableCell('Percobaan password acak, brute-force simulation, uji coba tombol logout.'),
                  tableCell('Sebelumnya terdapat tombol shortcut di UI yang mengisikan Password123! otomatis.'),
                  tableCell('Menghapus seluruh tombol shortcut autofill password, menerapkan hash bcrypt dan token JWT session.\nStatus: LOLOS (Aman)'),
                ],
              }),
              new TableRow({
                children: [
                  tableCell('4', { align: AlignmentType.CENTER, bgColor: COLOR_BG_LIGHT }),
                  tableCell('HTTPS & OWASP Security Headers', { bold: true, bgColor: COLOR_BG_LIGHT }),
                  tableCell('Pengecekan live domain via securityheaders.com dan terminal:\ncurl -I https://www.kiraniagp.my.id/', { bgColor: COLOR_BG_LIGHT }),
                  tableCell('Awalnya berstatus Grade D (Header CSP, HSTS, X-Frame-Options tidak ditemukan).', { bgColor: COLOR_BG_LIGHT }),
                  tableCell('Konfigurasi blok headers() di next.config.ts (CSP, HSTS 2 tahun preload, DENY, nosniff).\nStatus: LOLOS (Grade A+)', { bgColor: COLOR_BG_LIGHT }),
                ],
              }),
              new TableRow({
                children: [
                  tableCell('5', { align: AlignmentType.CENTER }),
                  tableCell('Manajemen Secret & Audit Dependensi', { bold: true }),
                  tableCell('Pemeriksaan riwayat git commit dan eksekusi command: npm audit pada folder frontend.'),
                  tableCell('Terdeteksi 15 celah keamanan (1 Critical pada Next.js <16.4.1, 5 High, 9 Moderate).', { color: 'E53E3E' }),
                  tableCell('Pembersihan fallback secret, upgrade Next.js ke 16.4.5, dan override minimatch@11.0.4.\nStatus: LOLOS (0 Vulnerabilities)'),
                ],
              }),
            ],
          }),

          p('', { spaceAfter: 160 }),

          // ================= POIN 9: TANGKAPAN LAYAR =================
          h1('9. Tangkapan Layar (Dokumentasi Visual)'),
          p(
            'Berikut adalah slot dokumentasi tangkapan layar sistem KIRANI AGP-III. Silakan sisipkan gambar screenshot hasil tangkapan Anda pada bingkai di bawah ini:'
          ),

          h2('a. Halaman Registrasi / Login'),
          screenshotSlot(
            'Halaman Login Panitia Bersih',
            'Sisipkan tangkapan layar halaman https://www.kiraniagp.my.id/login yang telah berdesain clean standar industri.'
          ),

          p('', { spaceAfter: 120 }),

          h2('b. Halaman Pengelolaan Data (CRUD Peserta & Barak)'),
          screenshotSlot(
            'Dashboard Kelola Data Panitia',
            'Sisipkan tangkapan layar ruang kerja panitia setelah login (Tabel manajemen peserta, penjadwalan, atau barak).'
          ),

          p('', { spaceAfter: 120 }),

          h2('c. Halaman Laporan & Live Score'),
          screenshotSlot(
            'Halaman Publik Live Score & Leaderboard',
            'Sisipkan tangkapan layar halaman https://www.kiraniagp.my.id/live-score yang menampilkan klasemen nilai terbuka.'
          ),

          p('', { spaceAfter: 120 }),

          h2('d. Bukti HTTPS & Domain Aktif'),
          screenshotSlot(
            'Bilah URL Browser Ber-HTTPS & Sertifikat SSL Valid',
            'Sisipkan tangkapan layar peramban web yang memperlihatkan gembok hijau https://www.kiraniagp.my.id dan jendela detail sertifikat SSL Let\'s Encrypt.'
          ),

          p('', { spaceAfter: 120 }),

          h2('e. Bukti Konfigurasi Hosting & DNS'),
          screenshotSlot(
            'Dashboard Vercel Deployment & DNS DomaiNesia',
            'Sisipkan tangkapan layar dashboard Vercel (Production status: Ready) dan tabel DNS Record DomaiNesia (Record A & CNAME).'
          ),

          p('', { spaceAfter: 120 }),

          h2('f. Bukti Self-Testing Keamanan'),
          screenshotSlot(
            'Hasil Scan SecurityHeaders.com & Terminal NPM Audit',
            'Sisipkan tangkapan layar hasil scan securityheaders.com (Grade A/A+) serta terminal eksekusi npm audit (found 0 vulnerabilities).'
          ),

          p('', { spaceAfter: 160 }),

          // ================= POIN 10: KENDALA DAN PERBAIKAN =================
          h1('10. Kendala dan Rencana Perbaikan'),
          bullet(
            'Kendala 1: Waktu Propagasi DNS & Caching Scanner',
            'Saat menghubungkan domain kiraniagp.my.id ke Vercel, pemindai keamanan sempat menampilkan status cache lama sebelum rekaman DNS baru dan konfigurasi header terbaca utuh.'
          ),
          bullet(
            'Kendala 2: Potensi Konflik npm audit fix --force',
            'Perintah pembaruan otomatis npm audit fix --force berisiko menurunkan (downgrade) pustaka linter ke versi Next.js 15 yang merusak kompatibilitas React 19.'
          ),
          bullet(
            'Solusi yang Telah Diterapkan',
            'Menggunakan fitur selective package overrides pada package.json sehingga kerentanan CVE pada pustaka minimatch berhasil ditambal tanpa menurunkan versi framework.'
          ),
          bullet(
            'Rencana Perbaikan Masa Depan',
            'Menambahkan proteksi Rate Limiting terdistribusi berbasis Redis (Upstash) pada rute API otentikasi untuk memperkuat pertahanan dari potensi serangan DDoS dan brute-force otomatis.'
          ),

          p('', { spaceAfter: 200 }),

          // Tanda tangan
          p('────────────────────────────────────────────────────────────────────────', {
            align: AlignmentType.CENTER,
            color: COLOR_BORDER,
            size: 18,
            spaceAfter: 100,
          }),
          p('Disusun dengan penuh kejujuran dan integritas akademik.', {
            italic: true,
            size: 20,
            color: COLOR_MUTED,
            align: AlignmentType.CENTER,
            spaceAfter: 40,
          }),
          p('Muhamad Prinaldi — Tugas Project Cyber Security', {
            bold: true,
            size: 22,
            color: COLOR_PRIMARY,
            align: AlignmentType.CENTER,
            spaceAfter: 0,
          }),
        ],
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);

  const outputPath1 = path.join(__dirname, 'TugasProject_CyberSec_MuhamadPrinaldi.docx');
  fs.writeFileSync(outputPath1, buffer);
  console.log('✅ File DOCX berhasil dibuat di:', outputPath1);

  const artifactDir = 'C:\\Users\\AldiPrinaldi\\.gemini\\antigravity\\brain\\68eef986-1f1f-46a3-a619-90397f1e409e';
  if (fs.existsSync(artifactDir)) {
    const outputPath2 = path.join(artifactDir, 'TugasProject_CyberSec_MuhamadPrinaldi.docx');
    fs.writeFileSync(outputPath2, buffer);
    console.log('✅ File DOCX berhasil disalin ke artifact di:', outputPath2);
  }
}

buildDocx().catch((err) => {
  console.error('❌ Gagal membuat DOCX:', err);
  process.exit(1);
});

