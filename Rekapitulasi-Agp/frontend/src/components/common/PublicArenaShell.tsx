import React from 'react';
import Link from 'next/link';
import { FileText, LayoutDashboard, Home, Crown, ArrowLeft } from 'lucide-react';
import { Button, LiveClock } from '@/components/ui';
import { ARENA_TABS, type UserProfileSummary } from './navConfig';
import { type AuthClientUser } from '@/lib/authClient';

interface PublicArenaShellProps {
  pathname: string | null;
  user: AuthClientUser | null;
  profile: UserProfileSummary | null;
  children: React.ReactNode;
}

export function PublicArenaShell({ pathname, user, profile, children }: PublicArenaShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#0B1930] text-[#FFFFFF] font-sans selection:bg-[#E89B00] selection:text-[#0B1930] relative overflow-x-hidden">
      <a href="#main-content" className="skip-to-content">
        Lewati ke konten utama
      </a>

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 bg-[#0B1930] border-b border-[#1E3A63] px-4 sm:px-8 py-2.5">
        <div className="max-w-[1320px] mx-auto flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-3 py-0.5 rounded-lg hover:opacity-90 transition-opacity shrink-0"
          >
            <img
              src="/images/agp-iv-2027-logo.png"
              alt="Logo Resmi AGP IV 2027"
              className="h-12 sm:h-14 w-auto object-contain shrink-0"
            />
          </Link>

          <nav
            className="hidden md:flex items-center gap-1 p-1 rounded-lg bg-[#071121] border border-[#1E3A63] shrink-0"
            aria-label="Navigasi Arena Publik"
          >
            {ARENA_TABS.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative px-3.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-[#E89B00] text-[#0B1930] font-bold'
                      : 'text-[#C8D6EA] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-1.5 whitespace-nowrap">
                    {link.icon}
                    <span>{link.label}</span>
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <LiveClock className="hidden 2xl:inline-flex whitespace-nowrap shrink-0" />
            <a
              href="/Juklak_AGP_IV_SMKN1_Soreang.pdf"
              download="Juklak_Resmi_AGP_IV_2027_SMKN1_Soreang.pdf"
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#2B4C7E] text-xs font-semibold text-white hover:border-[#E89B00] hover:text-[#E89B00] transition-colors whitespace-nowrap shrink-0"
            >
              <FileText className="w-4 h-4 text-[#E89B00] shrink-0" />
              <span>Unduh Juklak</span>
            </a>

            {user ? (
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E89B00] text-[#0B1930] text-xs font-bold hover:bg-[#F5AE18] transition-colors whitespace-nowrap shrink-0"
              >
                <LayoutDashboard className="w-4 h-4 shrink-0" />
                <span>Dashboard Panitia</span>
              </Link>
            ) : (
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#112340] border border-[#1E3A63] text-xs font-semibold text-white hover:border-[#E89B00] hover:text-[#E89B00] transition-colors whitespace-nowrap shrink-0"
              >
                <Home className="w-4 h-4 text-[#E89B00] shrink-0" />
                <span>Beranda</span>
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden max-w-[1320px] mx-auto mt-3 p-1 rounded-lg bg-[#071121] border border-[#1E3A63] grid grid-cols-3 gap-1">
          {ARENA_TABS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex flex-col items-center justify-center gap-1 px-1.5 py-2 rounded-md text-[11px] font-semibold text-center leading-tight transition-colors ${
                  isActive
                    ? 'bg-[#E89B00] text-[#0B1930] font-bold'
                    : 'text-[#C8D6EA] hover:text-white'
                }`}
              >
                {link.icon}
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>
      </header>

      {/* Main Public Content */}
      <main
        id="main-content"
        className="relative z-10 flex-1 w-full max-w-[1360px] mx-auto px-4 py-6 sm:px-8 sm:py-10"
      >
        {user && (
          <div className="mb-6 p-4 rounded-xl bg-[#162E52] border border-[#E89B00]/50 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#162E52] border border-[#E89B00]/50 flex items-center justify-center text-[#E89B00] shrink-0">
                <Crown className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#E89B00]">
                  Sesi Panitia Aktif ({profile?.role || 'OPERATOR'})
                </h4>
                <p className="text-xs text-[#C8D6EA]">
                  Anda sedang memantau Portal Live Arena Publik. Klik tombol di samping untuk
                  kembali ke Dashboard Panitia.
                </p>
              </div>
            </div>
            <Link href="/admin">
              <Button variant="primary" size="sm" className="shrink-0 gap-1.5">
                <ArrowLeft className="w-4 h-4" /> Kembali ke Dashboard
              </Button>
            </Link>
          </div>
        )}

        {children}
      </main>

      {/* Footer Meta Strip */}
      <footer className="border-t border-[#1E3A63] bg-[#071121] py-6 px-4 sm:px-8">
        <div className="max-w-[1320px] mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-[#A9BEDB]">
          <span className="font-semibold text-white">
            Sangga Kerja AGP IV 2027 &middot; SMKN 1 Soreang
          </span>
          <div className="flex flex-wrap items-center gap-5 font-medium">
            <Link href="/" className="hover:text-white transition-colors">
              Beranda
            </Link>
            <a
              href="/Juklak_AGP_IV_SMKN1_Soreang.pdf"
              download="Juklak_Resmi_AGP_IV_2027_SMKN1_Soreang.pdf"
              className="text-[#E89B00] font-semibold hover:underline"
            >
              Unduh Juklak PDF
            </a>
            <Link href="/schedule" className="hover:text-white transition-colors">
              Urutan Tampil
            </Link>
            <Link href="/barack" className="hover:text-white transition-colors">
              Lokasi Barak
            </Link>
            <Link href="/live-score" className="hover:text-white transition-colors">
              Pengumuman Juara
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
