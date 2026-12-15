import type { Metadata, Viewport } from 'next';
import { Poppins, JetBrains_Mono } from 'next/font/google';
import AppLayout from '@/components/common/AppLayout';
import '../globals.css';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-sans',
  display: 'swap',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'AGP IV 2027 - Papan Nilai, Urutan Tampil & Barak | SMKN 1 Soreang',
  description:
    'Sistem Rekapitulasi Nilai, Urutan Tampil Arena, Direktori Barak, dan Pengumuman Juara Resmi AGP IV 2027 SMKN 1 Soreang.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0B1930',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning className="scroll-smooth dark">
      <body
        suppressHydrationWarning
        className={`${poppins.variable} ${mono.variable} font-sans antialiased min-h-screen bg-[#0B1930] text-[#FFFFFF] selection:bg-[#E89B00] selection:text-[#0B1930]`}
      >
        <AppLayout>{children}</AppLayout>
      </body>
    </html>
  );
}
