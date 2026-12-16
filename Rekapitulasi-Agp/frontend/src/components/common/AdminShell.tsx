'use client';

import React from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Menu,
  Bell,
  Key,
  X,
  Search,
  Eye,
} from 'lucide-react';
import { Avatar, Dropdown, Input, Badge, Button, LiveClock } from '@/components/ui';
import {
  type NavLinkItem,
  type NotificationItem,
  type UserProfileSummary,
} from './navConfig';
import { type AuthClientUser } from '@/lib/authClient';

interface AdminShellProps {
  pathname: string | null;
  user: AuthClientUser | null;
  profile: UserProfileSummary | null;
  isReviewer: boolean;
  isSidebarCollapsed: boolean;
  toggleSidebar: () => void;
  isDrawerOpen: boolean;
  setIsDrawerOpen: (open: boolean) => void;
  currentLinks: NavLinkItem[];
  breadcrumbs: { label: string; href: string }[];
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  notifications: NotificationItem[];
  unreadCount: number;
  isNotificationsOpen: boolean;
  setIsNotificationsOpen: (open: boolean) => void;
  markAllNotificationsAsRead: () => void;
  notificationRef: React.RefObject<HTMLDivElement | null>;
  profileDropdownItems: {
    label: string;
    onClick: () => void;
    icon: React.ReactNode;
    danger?: boolean;
  }[];
  shouldReduceMotion: boolean | null;
  children: React.ReactNode;
}

const REVIEWER_WRITE_RE =
  /(tambah|hapus|delete|simpan|save|ubah|edit|perbarui|update|publish|publikasi|tarik|kunci|lock|reset|backup|restore|buat|create|panggil|selesai|mulai|tampil|alokasi|tetapkan|nonaktifkan|aktifkan)/i;
const REVIEWER_ALLOW_RE = /(cetak|unduh|download|pdf|ekspor|export|lihat|tutup|close|batal|cancel)/i;

export function AdminShell({
  pathname,
  user,
  profile,
  isReviewer,
  isSidebarCollapsed,
  toggleSidebar,
  isDrawerOpen,
  setIsDrawerOpen,
  currentLinks,
  breadcrumbs,
  globalSearch,
  setGlobalSearch,
  notifications,
  unreadCount,
  isNotificationsOpen,
  setIsNotificationsOpen,
  markAllNotificationsAsRead,
  notificationRef,
  profileDropdownItems,
  shouldReduceMotion,
  children,
}: AdminShellProps) {
  const renderNavLinks = (isMobile = false) => (
    <nav className="flex flex-col gap-1 px-3 py-4" aria-label="Menu Navigasi Panitia">
      <div
        className={`px-3 mb-2 text-xs font-mono font-bold text-[#8EA4C4] tracking-wider uppercase ${
          isSidebarCollapsed && !isMobile ? 'text-center' : ''
        }`}
      >
        {isSidebarCollapsed && !isMobile ? 'CMD' : 'Menu Panitia'}
      </div>
      {currentLinks.map((link) => {
        const isActive = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => isMobile && setIsDrawerOpen(false)}
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActive
                ? 'bg-[#162E52] text-[#FFFFFF] border border-[#25487A]'
                : 'text-[#C8D6EA] hover:text-[#FFFFFF] hover:bg-[#071121] border border-transparent'
            }`}
          >
            <span
              className={`shrink-0 flex items-center justify-center ${
                isActive ? 'text-[#E89B00]' : 'text-[#8EA4C4]'
              }`}
            >
              {link.icon}
            </span>
            {(!isSidebarCollapsed || isMobile) && <span className="truncate">{link.label}</span>}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#0B1930] text-[#FFFFFF] font-sans">
      <a href="#main-content" className="skip-to-content">
        Lewati ke konten utama
      </a>

      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: isSidebarCollapsed ? 76 : 252 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: 'easeOut' }}
        className="hidden md:flex flex-col flex-shrink-0 sticky top-0 h-screen overflow-hidden bg-[#162E52] border-r border-[#25487A] z-30"
      >
        <div className="h-16 flex items-center justify-between px-4 border-b border-[#25487A] shrink-0">
          {!isSidebarCollapsed ? (
            <Link href="/admin" className="flex items-center gap-2.5 group min-w-0">
              <img
                src="/images/agp-iv-2027-logo.png"
                alt="Logo Resmi AGP IV 2027"
                className="h-11 w-auto object-contain shrink-0"
              />
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-bold tracking-wider text-white leading-tight truncate">
                  AGP IV <span className="text-[#E89B00]">2027</span>
                </span>
                <span className="text-xs font-mono text-[#8EA4C4] leading-tight truncate">
                  REKAPITULASI PANITIA
                </span>
              </div>
            </Link>
          ) : (
            <Link href="/admin" className="mx-auto flex items-center justify-center">
              <img
                src="/images/agp-iv-2027-logo.png"
                alt="Logo Resmi AGP IV 2027"
                className="h-7 w-auto object-contain shrink-0"
              />
            </Link>
          )}

          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-lg border border-[#25487A] bg-[#0B1930] hover:bg-[#162E52] text-[#C8D6EA] hover:text-white transition-colors cursor-pointer"
            title={isSidebarCollapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            aria-label={isSidebarCollapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
          >
            {isSidebarCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">{renderNavLinks(false)}</div>

        <div
          className={`p-4 border-t border-[#25487A] flex flex-col gap-2 ${
            isSidebarCollapsed ? 'items-center' : ''
          }`}
        >
          {!isSidebarCollapsed ? (
            <>
              <div className="flex items-center gap-2 px-3 py-2 bg-[#0B1930] rounded-lg border border-[#1E3A63]">
                <span className="w-2 h-2 rounded-full bg-[#E89B00]" />
                <span className="text-xs font-mono text-[#E89B00] font-semibold">
                  SERVER TERHUBUNG
                </span>
              </div>
              <div className="text-xs font-mono text-[#8EA4C4] text-center mt-0.5">
                AGP IV 2027 • SMKN 1 Soreang
              </div>
            </>
          ) : (
            <span className="w-2.5 h-2.5 rounded-full bg-[#E89B00]" title="Server Online" />
          )}
        </div>
      </motion.aside>

      {/* Mobile Drawer Overlay */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex animate-in fade-in duration-200">
          <div className="fixed inset-0 bg-black/75" onClick={() => setIsDrawerOpen(false)} />
          <div className="relative w-72 h-full flex flex-col z-10 bg-[#162E52] border-r border-[#25487A] shadow-2xl animate-in slide-in-from-left duration-250">
            <div className="h-16 flex items-center justify-between px-4 border-b border-[#25487A] shrink-0">
              <span className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-[#E89B00] inline-block" /> AGP COMMAND
              </span>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="text-[#C8D6EA] hover:text-white hover:bg-[#162E52] p-2 rounded-lg border border-[#25487A] cursor-pointer"
                aria-label="Tutup Menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{renderNavLinks(true)}</div>
            <div className="p-4 border-t border-[#25487A] shrink-0">
              <div className="flex items-center gap-2 px-3 py-2 bg-[#0B1930] rounded-lg border border-[#1E3A63]">
                <span className="w-2 h-2 rounded-full bg-[#E89B00]" />
                <span className="text-xs font-mono text-[#E89B00] font-semibold">
                  SERVER TERHUBUNG
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-[#162E52] border-b border-[#25487A] flex items-center justify-between px-4 sm:px-6 sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="md:hidden p-2 rounded-lg border border-[#25487A] bg-[#0B1930] text-white hover:bg-[#162E52] cursor-pointer"
              aria-label="Buka navigasi menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav
              className="hidden sm:flex items-center gap-2 text-xs font-mono text-[#8EA4C4]"
              aria-label="Breadcrumb"
            >
              <span className="text-white font-semibold">CMD</span>
              {breadcrumbs.map((bc, idx) => (
                <React.Fragment key={bc.href}>
                  <span className="text-[#25487A]">/</span>
                  <span
                    className={
                      idx === breadcrumbs.length - 1 ? 'text-[#E89B00] font-bold' : 'text-[#C8D6EA]'
                    }
                  >
                    {bc.label}
                  </span>
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <LiveClock className="inline-flex scale-90 sm:scale-100 transform origin-right" />

            <div className="hidden lg:block w-60">
              <Input
                placeholder="Cari regu, pangkalan..."
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                className="py-1.5 text-xs"
                icon={<Search className="w-4 h-4 text-[#8EA4C4]" />}
              />
            </div>

            {/* Notifications Popover */}
            <div className="relative" ref={notificationRef}>
              <button
                onClick={() => {
                  setIsNotificationsOpen(!isNotificationsOpen);
                  if (!isNotificationsOpen) markAllNotificationsAsRead();
                }}
                className="p-2 rounded-lg border border-[#25487A] bg-[#0B1930] hover:bg-[#162E52] text-[#C8D6EA] hover:text-white transition-colors relative cursor-pointer"
                aria-label="Pusat notifikasi"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#E89B00] text-[#0B1930] font-mono font-bold text-xs flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {isNotificationsOpen && (
                  <motion.div
                    initial={
                      shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.95 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 5, scale: 0.95 }
                    }
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                    className="absolute right-0 mt-2 w-80 rounded-xl bg-[#162E52] border border-[#25487A] z-50 overflow-hidden shadow-2xl"
                  >
                    <div className="px-4 py-3 border-b border-[#25487A] flex justify-between items-center bg-[#0B1930]">
                      <span className="text-xs font-mono font-bold uppercase text-white">
                        Notifikasi Arena
                      </span>
                      {unreadCount > 0 && <Badge variant="primary">{unreadCount} Baru</Badge>}
                    </div>

                    <div className="max-h-64 overflow-y-auto divide-y divide-[#1E3A63]">
                      {notifications.length === 0 ? (
                        <div className="p-4 text-center text-xs text-[#8EA4C4]">
                          Belum ada notifikasi baru.
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif.id}
                            className={`p-3.5 flex flex-col gap-1 transition-colors ${
                              notif.unread ? 'bg-[#162E52]' : 'hover:bg-[#162E52]/60'
                            }`}
                          >
                            <div className="flex justify-between items-start gap-2">
                              <span className="text-xs font-bold text-white leading-tight">
                                {notif.title}
                              </span>
                              <span className="text-xs font-mono text-[#8EA4C4] whitespace-nowrap">
                                {notif.time}
                              </span>
                            </div>
                            <p className="text-xs text-[#C8D6EA] leading-relaxed">
                              {notif.message}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {user ? (
              <Dropdown
                align="right"
                trigger={
                  <div className="flex items-center gap-2 cursor-pointer group pl-1">
                    <Avatar
                      name={profile?.full_name || profile?.username || user.email || undefined}
                      size="sm"
                    />
                    <div className="hidden sm:flex flex-col items-start leading-none">
                      <span className="text-xs font-semibold text-white transition-colors">
                        {profile?.username || user.email?.split('@')[0]}
                      </span>
                      <span className="text-xs font-mono text-[#8EA4C4] uppercase mt-0.5">
                        {profile?.role || 'OPERATOR'}
                      </span>
                    </div>
                  </div>
                }
                items={profileDropdownItems}
              />
            ) : (
              <Link href="/login">
                <Button variant="primary" size="sm" className="gap-1.5">
                  <Key className="w-4 h-4" /> Login Panitia
                </Button>
              </Link>
            )}
          </div>
        </header>

        {isReviewer && (
          <div
            role="status"
            className="bg-[#1B2B14] border-b border-[#E89B00]/40 px-4 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
          >
            <div className="flex items-center gap-2 text-[#E89B00] font-medium">
              <Eye className="w-4 h-4 shrink-0" />
              <span>
                Mode Reviewer (Read-Only): Anda dapat meninjau seluruh data, klasemen, RBAC, dan
                audit log. Aksi tambah, ubah, publikasi, dan hapus data dinonaktifkan.
              </span>
            </div>
            <Badge variant="warning" className="font-mono">
              READ-ONLY ACCESS
            </Badge>
          </div>
        )}

        <main
          id="main-content"
          data-readonly={isReviewer ? 'true' : undefined}
          onSubmitCapture={(e) => {
            if (isReviewer) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
          onClickCapture={(e) => {
            if (!isReviewer) return;
            const btn = (e.target as HTMLElement | null)?.closest('button');
            if (!btn) return;
            const text = `${btn.textContent || ''} ${btn.getAttribute('aria-label') || ''} ${
              btn.getAttribute('title') || ''
            }`.toLowerCase();
            if (REVIEWER_WRITE_RE.test(text) && !REVIEWER_ALLOW_RE.test(text)) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
          className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
