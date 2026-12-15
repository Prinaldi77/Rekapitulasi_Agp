import type { Metadata, Viewport } from 'next';
import { Poppins, JetBrains_Mono } from 'next/font/google';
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
  title: 'AGP IV 2027 - Aktivitas Gerakan Pramuka SMKN 1 Soreang',
  description:
    'Portal Resmi Aktivitas Gerakan Pramuka Ke-IV (AGP IV) 2027 SMKN 1 Soreang tingkat Penggalang SD/MI, SMP/MTs, dan Penegak SMA/SMK/MA se-Jawa Barat Open.',
};

export const viewport: Viewport = {
  themeColor: '#0B1930',
};

export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning className="scroll-smooth dark">
      <body
        suppressHydrationWarning
        className={`${poppins.variable} ${mono.variable} font-sans antialiased min-h-screen bg-[#0B1930] text-[#FFFFFF] selection:bg-[#E89B00] selection:text-[#0B1930]`}
      >
        {children}
      </body>
    </html>
  );
}
