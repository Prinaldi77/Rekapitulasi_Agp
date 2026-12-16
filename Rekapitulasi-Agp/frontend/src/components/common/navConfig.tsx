import React from 'react';
import {
  Trophy,
  Clock,
  Tent,
  LayoutDashboard,
  Users,
  KeyRound,
  UserCheck,
  ClipboardList,
  Zap,
  FileText,
  Database,
  RefreshCw,
  Settings,
  ShieldAlert,
  User,
  Home,
} from 'lucide-react';
import { type EffectiveRole } from '@/lib/role';

export interface NavLinkItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

export interface UserProfileSummary {
  username?: string;
  full_name?: string;
  role?: 'GRAND_MASTER' | 'OPERATOR' | EffectiveRole;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  unread: boolean;
}

const BREADCRUMB_LABELS: Record<string, string> = {
  admin: 'ADMIN PORTAL',
  'score-entry': 'INPUT NILAI JURI',
  leaderboard: 'MASTER REKAP & SK',
  users: 'KELOLA PANITIA',
  'schedule-manage': 'KELOLA JADWAL',
  'barack-manage': 'KELOLA BARAK',
  'live-score': 'PENGUMUMAN JUARA & SK',
  schedule: 'WAKTU & URUTAN TAMPIL',
  barack: 'LOKASI BARAK',
};

export function getBreadcrumbs(pathname: string | null) {
  if (!pathname) return [];
  const segments = pathname.split('/').filter(Boolean);
  return segments.map((seg, index) => ({
    label: BREADCRUMB_LABELS[seg] || seg.toUpperCase(),
    href: '/' + segments.slice(0, index + 1).join('/'),
  }));
}

export const ARENA_TABS: NavLinkItem[] = [
  { label: 'WAKTU TAMPIL', href: '/schedule', icon: <Clock className="w-4 h-4" /> },
  { label: 'LOKASI BARAK', href: '/barack', icon: <Tent className="w-4 h-4" /> },
  { label: 'PENGUMUMAN JUARA', href: '/live-score', icon: <Trophy className="w-4 h-4" /> },
];

export const PUBLIC_LINKS: NavLinkItem[] = [
  { label: 'Landing Page', href: '/', icon: <Home className="w-4 h-4" /> },
  { label: 'Waktu Tampil', href: '/schedule', icon: <Clock className="w-4 h-4" /> },
  { label: 'Lokasi Barak', href: '/barack', icon: <Tent className="w-4 h-4" /> },
  { label: 'Pengumuman Juara', href: '/live-score', icon: <Trophy className="w-4 h-4" /> },
];

export const ROLE_NAV_LINKS: Record<EffectiveRole, NavLinkItem[]> = {
  SUPER_ADMIN: [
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
  ],
  ADMIN: [
    { label: 'Dashboard', href: '/admin', icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: 'Kelola Jadwal', href: '/admin/schedule-manage', icon: <Clock className="w-4 h-4" /> },
    { label: 'Kelola Barak', href: '/admin/barack-manage', icon: <Tent className="w-4 h-4" /> },
    { label: 'Data Peserta', href: '/admin/participants', icon: <UserCheck className="w-4 h-4" /> },
    { label: 'Kategori Penilaian', href: '/admin/categories', icon: <ClipboardList className="w-4 h-4" /> },
    { label: 'Input Nilai Juri', href: '/admin/score-entry', icon: <Zap className="w-4 h-4" /> },
    { label: 'Rekap & SK Juara', href: '/admin/leaderboard', icon: <Trophy className="w-4 h-4" /> },
    { label: 'Operator Rekap', href: '/admin/operators', icon: <Users className="w-4 h-4" /> },
    { label: 'Pratinjau Publik', href: '/live-score', icon: <FileText className="w-4 h-4" /> },
  ],
  OPERATOR_REKAP: [
    { label: 'Dashboard', href: '/admin', icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: 'Input Nilai Juri', href: '/admin/score-entry', icon: <Zap className="w-4 h-4" /> },
    { label: 'Rekap & SK Juara', href: '/admin/leaderboard', icon: <Trophy className="w-4 h-4" /> },
    { label: 'Pratinjau Publik', href: '/live-score', icon: <FileText className="w-4 h-4" /> },
    { label: 'Profile', href: '/admin/profile', icon: <User className="w-4 h-4" /> },
  ],
  REVIEWER: [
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
  ],
};

export function normalizeRoleKey(profile: UserProfileSummary | null): EffectiveRole | 'PUBLIC' {
  if (!profile) return 'PUBLIC';
  const roleStr = profile.role;
  if (roleStr === 'REVIEWER') return 'REVIEWER';
  if (roleStr === 'SUPER_ADMIN' || roleStr === 'GRAND_MASTER') return 'SUPER_ADMIN';
  if (roleStr === 'ADMIN') return 'ADMIN';
  return 'OPERATOR_REKAP';
}
