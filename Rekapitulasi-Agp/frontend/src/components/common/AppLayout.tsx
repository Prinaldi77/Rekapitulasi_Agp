'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { resolveEffectiveRole, getDefaultRoleFullName, type EffectiveRole } from '@/lib/role';
import { Avatar, Dropdown, Input, Badge, Button, LiveClock } from '@/components/ui';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Trophy, Clock, Tent, LayoutDashboard, Users, KeyRound, UserCheck,
  ClipboardList, Zap, FileText, Database, RefreshCw, Settings, ShieldAlert,
  User, LogOut, ChevronLeft, ChevronRight, Menu, Bell, Key, Crown, ArrowLeft, Home, X, Search, Eye
} from 'lucide-react';

interface UserProfile {
  username?: string;
  full_name?: string;
  role?: 'GRAND_MASTER' | 'OPERATOR' | EffectiveRole;
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  unread: boolean;
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();

  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const notificationRef = useRef<HTMLDivElement>(null);

  const isLoginPage = pathname === '/login';
  const isAdminRoute = pathname?.startsWith('/admin');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('agp_sidebar_collapsed') === 'true';
      setIsSidebarCollapsed(saved);
    }
  }, []);

  useEffect(() => {
    const getSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const session = data?.session ?? null;

        let currentUser = session?.user ?? null;

        if (!currentUser && typeof window !== 'undefined') {
          const savedDevUser = localStorage.getItem('agp_dev_user');
          if (savedDevUser) {
            try {
              currentUser = JSON.parse(savedDevUser);
            } catch {
              currentUser = null;
            }
          }
        }

        setUser(currentUser);

        if (currentUser) {
          const { data: profData } = await supabase
            .from('profiles')
            .select('username, full_name, role')
            .eq('id', currentUser.id)
            .maybeSingle();

          const metaRole = (currentUser as any).user_metadata?.role;
          const dbRole = profData?.role;
          const uname = (
            profData?.username ||
            (currentUser as any).user_metadata?.username ||
            currentUser.email?.split('@')[0] ||
            'operator'
          ).toLowerCase();

          const effectiveRole = resolveEffectiveRole({
            dbRole,
            metaRole,
            username: uname,
            email: currentUser.email,
          });

          const defaultFullName = getDefaultRoleFullName(effectiveRole);

          setProfile({
            username: uname,
            full_name: profData?.full_name || session?.user?.user_metadata?.full_name || defaultFullName,
            role: effectiveRole,
          });
        } else {
          setProfile(null);
        }
      } catch (err) {
        console.warn('AppLayout auth check notice:', err);
      }
    };

    getSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      try {
        setUser(session?.user ?? null);
        if (session?.user) {
          const { data: profData } = await supabase
            .from('profiles')
            .select('username, full_name, role')
            .eq('id', session.user.id)
            .maybeSingle();

          const metaRole = session.user.user_metadata?.role;
          const dbRole = profData?.role;
          const uname = (
            profData?.username ||
            session.user.user_metadata?.username ||
            session.user.email?.split('@')[0] ||
            'operator'
          ).toLowerCase();

          const effectiveRole = resolveEffectiveRole({
            dbRole,
            metaRole,
            username: uname,
            email: session.user.email,
          });

          const defaultFullName = getDefaultRoleFullName(effectiveRole);

          setProfile({
            username: uname,
            full_name: profData?.full_name || session.user.user_metadata?.full_name || defaultFullName,
            role: effectiveRole,
          });
        } else {
          setProfile(null);
        }
      } catch (err) {
        console.warn('AppLayout onAuthStateChange notice:', err);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  // Realtime Supabase notifications listener
  useEffect(() => {
    const channel = supabase
      .channel('realtime-app-notifications')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'schedules' },
        (payload: any) => {
          const newStatus = payload.new?.status;
          if (newStatus === 'NOW PERFORMING') {
            const newItem: NotificationItem = {
              id: String(Date.now()),
              title: 'Urutan Tampil Realtime',
              message: `Tim peserta baru saja dipanggil dan tampil di Arena Lapangan Utama!`,
              time: 'Baru saja',
              unread: true,
            };
            setNotifications((prev) => [newItem, ...prev.slice(0, 9)]);
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'scores' },
        () => {
          if (user) {
            const newItem: NotificationItem = {
              id: String(Date.now()),
              title: 'Nilai Juri Masuk',
              message: `Rekap nilai baru dari Dewan Juri telah terisi ke sistem rekapitulasi.`,
              time: 'Baru saja',
              unread: true,
            };
            setNotifications((prev) => [newItem, ...prev.slice(0, 9)]);
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'baracks' },
        () => {
          const newItem: NotificationItem = {
            id: String(Date.now()),
            title: 'Update Ruang Transit',
            message: `Alokasi barak peserta diperbarui oleh Panitia Logistik.`,
            time: 'Baru saja',
            unread: true,
          };
          setNotifications((prev) => [newItem, ...prev.slice(0, 9)]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (isLoginPage) {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  const toggleSidebar = () => {
    const nextState = !isSidebarCollapsed;
    setIsSidebarCollapsed(nextState);
    localStorage.setItem('agp_sidebar_collapsed', String(nextState));
  };

  const getBreadcrumbs = () => {
    if (!pathname) return [];
    const segments = pathname.split('/').filter(Boolean);
    return segments.map((seg, index) => {
      const href = '/' + segments.slice(0, index + 1).join('/');
      let label = seg.toUpperCase();
      if (seg === 'admin') label = 'ADMIN PORTAL';
      else if (seg === 'score-entry') label = 'INPUT NILAI JURI';
      else if (seg === 'leaderboard') label = 'MASTER REKAP & SK';
      else if (seg === 'users') label = 'KELOLA PANITIA';
      else if (seg === 'schedule-manage') label = 'KELOLA JADWAL';
      else if (seg === 'barack-manage') label = 'KELOLA BARAK';
      else if (seg === 'live-score') label = 'PENGUMUMAN JUARA & SK';
      else if (seg === 'schedule') label = 'WAKTU & URUTAN TAMPIL';
      else if (seg === 'barack') label = 'LOKASI BARAK';
      return { label, href };
    });
  };

  const breadcrumbs = getBreadcrumbs();

  const publicLinks = [
    { label: 'Landing Page', href: '/', icon: <Home className="w-4 h-4" /> },
    { label: 'Waktu Tampil', href: '/schedule', icon: <Clock className="w-4 h-4" /> },
    { label: 'Lokasi Barak', href: '/barack', icon: <Tent className="w-4 h-4" /> },
    { label: 'Pengumuman Juara', href: '/live-score', icon: <Trophy className="w-4 h-4" /> },
  ];

  const superAdminLinks = [
    { label: 'Dashboard', href: '/admin', icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: 'Input Nilai Juri', href: '/admin/score-entry', icon: <Zap className="w-4 h-4" /> },
    { label: 'Rekap & SK Juara', href: '/admin/leaderboard', icon: <Trophy className="w-4 h-4" /> },
    { label: 'Kelola Jadwal', href: '/admin/schedule-manage', icon: <Clock className="w-4 h-4" /> },
    { label: 'Kelola Barak', href: '/admin/barack-manage', icon: <Tent className="w-4 h-4" /> },
    { label: 'Data Peserta', href: '/admin/participants', icon: <UserCheck className="w-4 h-4" /> },
    { label: 'Kategori Penilaian', href: '/admin/categories', icon: <ClipboardList className="w-4 h-4" /> },
    { label: 'User Management', href: '/admin/users', icon: <Users className="w-4 h-4" /> },
    { label: 'Role Management', href: '/admin/roles', icon: <KeyRound className="w-4 h-4" /> },
    { label: 'Audit Log', href: '/admin/audit-logs', icon: <ShieldAlert className="w-4 h-4" /> },
    { label: 'Backup Database', href: '/admin/backup', icon: <Database className="w-4 h-4" /> },
    { label: 'Restore Database', href: '/admin/restore', icon: <RefreshCw className="w-4 h-4" /> },
    { label: 'Pengaturan Sistem', href: '/admin/settings', icon: <Settings className="w-4 h-4" /> },
    { label: 'Pratinjau Publik', href: '/live-score', icon: <FileText className="w-4 h-4" /> },
  ];

  const adminLinks = [
    { label: 'Dashboard', href: '/admin', icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: 'Kelola Jadwal', href: '/admin/schedule-manage', icon: <Clock className="w-4 h-4" /> },
    { label: 'Kelola Barak', href: '/admin/barack-manage', icon: <Tent className="w-4 h-4" /> },
    { label: 'Data Peserta', href: '/admin/participants', icon: <UserCheck className="w-4 h-4" /> },
    { label: 'Kategori Penilaian', href: '/admin/categories', icon: <ClipboardList className="w-4 h-4" /> },
    { label: 'Input Nilai Juri', href: '/admin/score-entry', icon: <Zap className="w-4 h-4" /> },
    { label: 'Rekap & SK Juara', href: '/admin/leaderboard', icon: <Trophy className="w-4 h-4" /> },
    { label: 'Operator Rekap', href: '/admin/operators', icon: <Users className="w-4 h-4" /> },
    { label: 'Pratinjau Publik', href: '/live-score', icon: <FileText className="w-4 h-4" /> },
  ];

  const operatorRekapLinks = [
    { label: 'Dashboard', href: '/admin', icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: 'Input Nilai Juri', href: '/admin/score-entry', icon: <Zap className="w-4 h-4" /> },
    { label: 'Rekap & SK Juara', href: '/admin/leaderboard', icon: <Trophy className="w-4 h-4" /> },
    { label: 'Pratinjau Publik', href: '/live-score', icon: <FileText className="w-4 h-4" /> },
    { label: 'Profile', href: '/admin/profile', icon: <User className="w-4 h-4" /> },
  ];

  const reviewerLinks = [
    { label: 'Dashboard (Read-Only)', href: '/admin', icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: 'Rekap & SK Juara', href: '/admin/leaderboard', icon: <Trophy className="w-4 h-4" /> },
    { label: 'Data Peserta', href: '/admin/participants', icon: <UserCheck className="w-4 h-4" /> },
    { label: 'Jadwal Arena', href: '/admin/schedule-manage', icon: <Clock className="w-4 h-4" /> },
    { label: 'Lokasi Barak', href: '/admin/barack-manage', icon: <Tent className="w-4 h-4" /> },
    { label: 'Kategori Penilaian', href: '/admin/categories', icon: <ClipboardList className="w-4 h-4" /> },
    { label: 'Role Management', href: '/admin/roles', icon: <KeyRound className="w-4 h-4" /> },
    { label: 'Daftar Panitia', href: '/admin/users', icon: <Users className="w-4 h-4" /> },
    { label: 'Audit Log', href: '/admin/audit-logs', icon: <ShieldAlert className="w-4 h-4" /> },
    { label: 'Pratinjau Publik', href: '/live-score', icon: <FileText className="w-4 h-4" /> },
  ];

  const getRole = () => {
    if (!profile) return 'PUBLIC';
    const roleStr = profile.role;
    if (roleStr === 'REVIEWER') return 'REVIEWER';
    if (roleStr === 'SUPER_ADMIN' || roleStr === 'GRAND_MASTER') return 'SUPER_ADMIN';
    if (roleStr === 'ADMIN') return 'ADMIN';
    return 'OPERATOR_REKAP';
  };

  const effectiveRole = getRole();
  const isReviewer = effectiveRole === 'REVIEWER';

  const currentLinks = isAdminRoute
    ? effectiveRole === 'SUPER_ADMIN'
      ? superAdminLinks
      : effectiveRole === 'ADMIN'
        ? adminLinks
        : effectiveRole === 'REVIEWER'
          ? reviewerLinks
          : operatorRekapLinks
    : publicLinks;

  const profileDropdownItems = [
    {
      label: profile?.full_name || 'User Profile',
      onClick: () => {},
      icon: <User className="w-4 h-4" />,
    },
    {
      label: 'Portal Admin',
      onClick: () => router.push('/admin'),
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      label: 'Logout Portal',
      onClick: handleLogout,
      icon: <LogOut className="w-4 h-4" />,
      danger: true,
    },
  ];

  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllNotificationsAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, unread: false })));
  };

  // ============================================================================
  // PUBLIC WEB SHELL (/schedule, /barack, /live-score)
  // Clean Architectural Bar with Plus Jakarta Sans & JetBrains Mono
  // ============================================================================
  if (!isAdminRoute) {
    const arenaTabs = [
      { label: 'WAKTU TAMPIL', href: '/schedule', icon: <Clock className="w-4 h-4" /> },
      { label: 'LOKASI BARAK', href: '/barack', icon: <Tent className="w-4 h-4" /> },
      { label: 'PENGUMUMAN JUARA', href: '/live-score', icon: <Trophy className="w-4 h-4" /> },
    ];

    return (
      <div className="min-h-screen flex flex-col bg-[#0B1930] text-[#FFFFFF] font-sans selection:bg-[#E89B00] selection:text-[#0B1930] relative overflow-x-hidden">
        <a href="#main-content" className="skip-to-content">
          Lewati ke konten utama
        </a>

        {/* Minimalist Top Navigation Bar */}
        <header className="sticky top-0 z-50 bg-[#0B1930]/95 border-b border-[#1E3A63] backdrop-blur-md px-4 sm:px-8 py-3.5">
          <div className="max-w-[1360px] mx-auto flex items-center justify-between gap-3">
            {/* Left: Brand Link */}
            <Link
              href="/"
              className="inline-flex items-center gap-3 py-1 px-2.5 rounded-lg hover:bg-[#162E52] transition-colors shrink-0"
            >
              <img
                src="/images/agp-iv-2027-logo.png"
                alt="Logo Resmi AGP IV 2027"
                className="h-9 sm:h-10 w-auto object-contain shrink-0"
              />
              <div className="flex flex-col leading-tight">
                <span className="text-sm font-bold tracking-wider uppercase text-white">
                  AGP IV <span className="text-[#E89B00]">2027</span>
                </span>
                <span className="text-xs font-mono tracking-wider text-[#8EA4C4]">
                  PORTAL RESMI ARENA
                </span>
              </div>
            </Link>

            {/* Center: Segmented Navigation Switcher with Framer Motion layoutId */}
            <nav
              className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-[#162E52] border border-[#25487A] shrink-0"
              aria-label="Navigasi Arena Publik"
            >
              {arenaTabs.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative px-3 py-1.5 rounded-lg text-xs font-bold tracking-wider uppercase whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                      isActive ? 'text-[#0B1930]' : 'text-[#C8D6EA] hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="arena-nav-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-[#E89B00]"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5 whitespace-nowrap">
                      {link.icon}
                      <span>{link.label}</span>
                    </span>
                  </Link>
                );
              })}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <LiveClock className="hidden 2xl:inline-flex whitespace-nowrap shrink-0" />
              <a
                href="/Juklak_AGP_III_SMKN1_Soreang.pdf"
                download="Juklak_Resmi_AGP_SMKN1_Soreang.pdf"
                className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#162E52] border border-[#25487A] text-xs font-bold text-[#E89B00] hover:bg-[#162E52] hover:border-[#E89B00] transition-colors whitespace-nowrap shrink-0"
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>Unduh Juklak</span>
              </a>

              {user ? (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E89B00] text-[#0B1930] text-xs font-bold hover:bg-[#F5B027] transition-colors shadow-sm whitespace-nowrap shrink-0"
                >
                  <LayoutDashboard className="w-4 h-4 shrink-0" />
                  <span>Dashboard Panitia</span>
                </Link>
              ) : (
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#162E52] border border-[#25487A] text-xs font-semibold text-white hover:border-[#E89B00] hover:text-[#E89B00] transition-colors whitespace-nowrap shrink-0"
                >
                  <Home className="w-4 h-4 text-[#E89B00] shrink-0" />
                  <span>Beranda</span>
                </Link>
              )}
            </div>
          </div>

          {/* Mobile Navigation */}
          <div className="md:hidden max-w-[1360px] mx-auto mt-3 p-1 rounded-xl bg-[#162E52] border border-[#25487A] grid grid-cols-3 gap-1">
            {arenaTabs.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex flex-col items-center justify-center gap-1 px-1.5 py-2 rounded-lg text-[10px] font-bold tracking-wide uppercase text-center leading-tight transition-colors ${
                    isActive
                      ? 'bg-[#E89B00] text-[#0B1930]'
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
                    Anda sedang memantau Portal Live Arena Publik. Klik tombol di samping untuk kembali ke Dashboard Panitia.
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
        <footer className="border-t border-[#1E3A63] bg-[#071121] py-6 px-4 text-center">
          <div className="max-w-[1360px] mx-auto flex flex-wrap items-center justify-between gap-3 text-xs font-mono uppercase tracking-wider text-[#8EA4C4]">
            <span className="text-[#FFFFFF]">KIRANI AGP • SMKN 1 SOREANG LIVE ARENA PORTAL</span>
            <div className="flex items-center gap-4">
              <Link href="/" className="hover:text-[#E89B00] transition-colors">
                BERANDA EVENT
              </Link>
              <span>•</span>
              <a
                href="/Juklak_AGP_III_SMKN1_Soreang.pdf"
                download="Juklak_Resmi_AGP_SMKN1_Soreang.pdf"
                className="text-[#E89B00] hover:underline"
              >
                UNDUH JUKLAK PDF
              </a>
              <span>•</span>
              <Link href="/schedule" className="hover:text-[#E89B00] transition-colors">
                WAKTU TAMPIL
              </Link>
              <span>•</span>
              <Link href="/barack" className="hover:text-[#E89B00] transition-colors">
                LOKASI BARAK
              </Link>
              <span>•</span>
              <Link href="/live-score" className="hover:text-[#E89B00] transition-colors">
                PENGUMUMAN JUARA
              </Link>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  // ============================================================================
  // COMMITTEE ADMIN SHELL (/admin/*)
  // Clean Professional Workspace with Plus Jakarta Sans & JetBrains Mono
  // ============================================================================
  const renderNavLinks = (isMobile: boolean = false) => {
    return (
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
              <span className={`shrink-0 flex items-center justify-center ${isActive ? 'text-[#E89B00]' : 'text-[#8EA4C4]'}`}>
                {link.icon}
              </span>
              {(!isSidebarCollapsed || isMobile) && <span className="truncate">{link.label}</span>}
            </Link>
          );
        })}
      </nav>
    );
  };

  return (
    <div className="min-h-screen flex bg-[#0B1930] text-[#FFFFFF] font-sans">
      <a href="#main-content" className="skip-to-content">
        Lewati ke konten utama
      </a>

      {/* 1. DESKTOP SIDEBAR */}
      <motion.aside
        animate={{ width: isSidebarCollapsed ? 76 : 252 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: 'easeOut' }}
        className="hidden md:flex flex-col flex-shrink-0 sticky top-0 h-screen overflow-hidden bg-[#162E52] border-r border-[#25487A] z-30"
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-[#25487A] shrink-0">
          {!isSidebarCollapsed ? (
            <Link href="/admin" className="flex items-center gap-2.5 group min-w-0">
              <img
                src="/images/agp-iv-2027-logo.png"
                alt="Logo Resmi AGP IV 2027"
                className="h-9 w-auto object-contain shrink-0"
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
            {isSidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Area */}
        <div className="flex-1 overflow-y-auto">{renderNavLinks(false)}</div>

        {/* Footer Area with Server Status */}
        <div className={`p-4 border-t border-[#25487A] flex flex-col gap-2 ${isSidebarCollapsed ? 'items-center' : ''}`}>
          {!isSidebarCollapsed ? (
            <>
              <div className="flex items-center gap-2 px-3 py-2 bg-[#0B1930] rounded-lg border border-[#1E3A63]">
                <span className="w-2 h-2 rounded-full bg-[#E89B00]" />
                <span className="text-xs font-mono text-[#E89B00] font-semibold">SERVER TERHUBUNG</span>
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

      {/* 2. MOBILE DRAWER OVERLAY */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex animate-in fade-in duration-200">
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setIsDrawerOpen(false)}
          />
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
                <span className="text-xs font-mono text-[#E89B00] font-semibold">SERVER TERHUBUNG</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. MAIN WORKSPACE */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOPBAR */}
        <header className="h-16 bg-[#162E52] border-b border-[#25487A] flex items-center justify-between px-4 sm:px-6 sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="md:hidden p-2 rounded-lg border border-[#25487A] bg-[#0B1930] text-white hover:bg-[#162E52] cursor-pointer"
              aria-label="Buka navigasi menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav className="hidden sm:flex items-center gap-2 text-xs font-mono text-[#8EA4C4]" aria-label="Breadcrumb">
              <span className="text-white font-semibold">CMD</span>
              {breadcrumbs.map((bc, idx) => (
                <React.Fragment key={bc.href}>
                  <span className="text-[#25487A]">/</span>
                  <span
                    className={
                      idx === breadcrumbs.length - 1
                        ? 'text-[#E89B00] font-bold'
                        : 'text-[#C8D6EA]'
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
                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 5, scale: 0.95 }}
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
                            <p className="text-xs text-[#C8D6EA] leading-relaxed">{notif.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile Dropdown */}
            {user ? (
              <Dropdown
                align="right"
                trigger={
                  <div className="flex items-center gap-2 cursor-pointer group pl-1">
                    <Avatar name={profile?.full_name || profile?.username || user.email} size="sm" />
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

        {/* READ-ONLY BANNER FOR REVIEWER */}
        {isReviewer && (
          <div
            role="status"
            className="bg-[#1B2B14] border-b border-[#E89B00]/40 px-4 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
          >
            <div className="flex items-center gap-2 text-[#E89B00] font-medium">
              <Eye className="w-4 h-4 shrink-0" />
              <span>
                Mode Reviewer (Read-Only): Anda dapat meninjau seluruh data, klasemen, RBAC, dan audit log. Aksi tambah, ubah, publikasi, dan hapus data dinonaktifkan.
              </span>
            </div>
            <Badge variant="warning" className="font-mono">
              READ-ONLY ACCESS
            </Badge>
          </div>
        )}

        {/* MAIN WORKING AREA */}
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
            const target = e.target as HTMLElement | null;
            const btn = target?.closest('button');
            if (!btn) return;
            const text = `${btn.textContent || ''} ${btn.getAttribute('aria-label') || ''} ${btn.getAttribute('title') || ''}`.toLowerCase();
            const writeKeyword =
              /(tambah|hapus|delete|simpan|save|ubah|edit|perbarui|update|publish|publikasi|tarik|kunci|lock|reset|backup|restore|buat|create|panggil|selesai|mulai|tampil|alokasi|tetapkan|nonaktifkan|aktifkan)/i;
            if (writeKeyword.test(text) && !/(cetak|unduh|download|pdf|ekspor|export|lihat|tutup|close|batal|cancel)/i.test(text)) {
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
