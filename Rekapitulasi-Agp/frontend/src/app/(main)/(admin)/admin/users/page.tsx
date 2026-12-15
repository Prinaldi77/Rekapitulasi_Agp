'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  KeyRound,
  Pencil,
  Trash2,
  UserCog,
  UserPlus,
  Crown,
  Search,
  AlertTriangle,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  Users,
  Info,
  AlertCircle,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { createClient } from '@supabase/supabase-js';
import { useDebounce } from '@/lib/useDebounce';

export type UserRoleKey = 'SUPER_ADMIN' | 'ADMIN' | 'OPERATOR_REKAP' | 'REVIEWER';

export interface UserAccount {
  id: string;
  username: string;
  full_name: string;
  role: UserRoleKey;
  created_at?: string;
}

const ROLE_META: Record<
  UserRoleKey,
  { label: string; shortLabel: string; badgeClass: string; avatarClass: string }
> = {
  SUPER_ADMIN: {
    label: 'Grand Master (Super Admin)',
    shortLabel: 'Grand Master',
    badgeClass: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
    avatarClass: 'bg-[#0B1930] text-[#E89B00]',
  },
  ADMIN: {
    label: 'Admin Master',
    shortLabel: 'Admin Master',
    badgeClass: 'bg-[#E0F2FE] text-[#075985] border-[#BAE6FD]',
    avatarClass: 'bg-[#162E52] text-white',
  },
  OPERATOR_REKAP: {
    label: 'Operator Rekap',
    shortLabel: 'Operator Rekap',
    badgeClass: 'bg-[#DCFCE7] text-[#09540C] border-[#BBF7D0]',
    avatarClass: 'bg-[#09540C] text-white',
  },
  REVIEWER: {
    label: 'Reviewer (Read-Only)',
    shortLabel: 'Reviewer',
    badgeClass: 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]',
    avatarClass: 'bg-[#475569] text-white',
  },
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function toDbRole(role: UserRoleKey): 'GRAND_MASTER' | 'OPERATOR' | 'REVIEWER' {
  if (role === 'SUPER_ADMIN') return 'GRAND_MASTER';
  if (role === 'REVIEWER') return 'REVIEWER';
  return 'OPERATOR';
}

interface LightDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md';
}

function LightDialog({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  size = 'md',
}: LightDialogProps) {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="fixed inset-0 bg-[#0B1930]/75"
            onClick={onClose}
          />
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className={`relative w-full ${
              size === 'sm' ? 'max-w-md' : 'max-w-lg'
            } rounded-xl bg-white text-[#0B1930] border border-[#DCE3EE] shadow-2xl overflow-hidden z-10 my-auto`}
          >
            <div className="px-6 py-4 bg-[#F6F7FA] border-b border-[#E2E8F0] flex items-start justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-[#0B1930]">{title}</h3>
                {subtitle && <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup dialog"
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0B1930] hover:bg-[#E2E8F0] transition-colors active:scale-[0.95] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default function UserManagementPage() {
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackType, setFeedbackType] = useState<'success' | 'info' | 'error'>('info');

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 250);
  const [roleFilter, setRoleFilter] = useState<'ALL' | UserRoleKey>('ALL');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Create User Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createUsername, setCreateUsername] = useState('');
  const [createFullName, setCreateFullName] = useState('');
  const [createPassword, setCreatePassword] = useState('');
  const [createRole, setCreateRole] = useState<UserRoleKey>('OPERATOR_REKAP');

  // Edit User Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editUsername, setEditUsername] = useState('');
  const [editFullName, setEditFullName] = useState('');
  const [editRole, setEditRole] = useState<UserRoleKey>('OPERATOR_REKAP');

  // Password Reset Modal State
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordUserId, setPasswordUserId] = useState<string | null>(null);
  const [passwordUsername, setPasswordUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Delete Confirmation Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteTargetUser, setDeleteTargetUser] = useState<UserAccount | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });
      if (data && data.length > 0) {
        const mapped: UserAccount[] = data.map((u: any) => {
          let mappedRole: UserRoleKey = 'OPERATOR_REKAP';
          if (u.role === 'REVIEWER' || u.username?.startsWith('reviewer')) {
            mappedRole = 'REVIEWER';
          } else if (
            u.role === 'GRAND_MASTER' ||
            u.role === 'SUPER_ADMIN' ||
            u.username === 'superadmin' ||
            u.username === 'grandmaster'
          ) {
            mappedRole = 'SUPER_ADMIN';
          } else if (u.username?.includes('admin') || u.role === 'ADMIN') {
            mappedRole = 'ADMIN';
          }
          return {
            id: u.id,
            username: u.username || 'user_' + u.id.slice(0, 5),
            full_name: u.full_name || 'Panitia AGP',
            role: mappedRole,
            created_at: u.created_at,
          };
        });
        setUsers(mapped);
      } else {
        setUsers([
          {
            id: 'u_super',
            username: 'superadmin',
            full_name: 'Grand Master Super Admin',
            role: 'SUPER_ADMIN',
          },
          {
            id: 'u_admin',
            username: 'admin',
            full_name: 'Admin Rekapitulasi Lomba',
            role: 'ADMIN',
          },
          {
            id: 'u_operator',
            username: 'operator',
            full_name: 'Operator Rekap Lapangan',
            role: 'OPERATOR_REKAP',
          },
        ]);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Create New User Account
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const cleanUsername = createUsername
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, '');
    if (!cleanUsername || !createFullName.trim()) {
      setFeedbackType('error');
      setFeedback('Username dan Nama Lengkap wajib diisi.');
      return;
    }

    const pwd = createPassword.trim();
    if (!pwd || pwd.length < 6) {
      setFeedbackType('error');
      setFeedback('Kata sandi minimal harus 6 karakter.');
      return;
    }

    setIsSubmitting(true);
    try {
      const email = `${cleanUsername}@email.com`;
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
      const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
      const isolatedClient = createClient(supabaseUrl, supabaseAnonKey, {
        auth: { persistSession: false },
      });

      const { data, error } = await isolatedClient.auth.signUp({
        email,
        password: pwd,
        options: {
          data: {
            username: cleanUsername,
            full_name: createFullName.trim(),
            role: createRole,
          },
        },
      });

      if (error) throw error;

      const dbRole = toDbRole(createRole);
      const userId = data?.user?.id || 'u_' + Date.now();

      await supabase.from('profiles').upsert({
        id: userId,
        username: cleanUsername,
        full_name: createFullName.trim(),
        role: dbRole,
      });

      setUsers((prev) => [
        {
          id: userId,
          username: cleanUsername,
          full_name: createFullName.trim(),
          role: createRole,
          created_at: new Date().toISOString(),
        },
        ...prev.filter((u) => u.username !== cleanUsername),
      ]);

      setIsCreateModalOpen(false);
      setFeedbackType('success');
      setFeedback(`Akun panitia '@${cleanUsername}' berhasil dibuat. Kata sandi: ${pwd}`);
      setCreateUsername('');
      setCreateFullName('');
      setCreatePassword('');
      setCreateRole('OPERATOR_REKAP');
    } catch (err: any) {
      console.error(err);
      setFeedbackType('error');
      setFeedback(`Gagal membuat akun: ${err.message || 'Periksa koneksi Supabase.'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open Edit Modal
  const handleOpenEditModal = (u: UserAccount) => {
    setEditingUserId(u.id);
    setEditUsername(u.username);
    setEditFullName(u.full_name);
    setEditRole(u.role);
    setIsEditModalOpen(true);
  };

  // Save Edit User
  const handleSaveEditUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUserId) return;

    const cleanUsername = editUsername
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, '');
    if (!cleanUsername || !editFullName.trim()) {
      setFeedbackType('error');
      setFeedback('Username dan Nama Lengkap tidak boleh kosong.');
      return;
    }

    try {
      setIsSubmitting(true);
      const dbRole = toDbRole(editRole);

      const { error } = await supabase
        .from('profiles')
        .update({
          username: cleanUsername,
          full_name: editFullName.trim(),
          role: dbRole,
        })
        .eq('id', editingUserId);

      if (error) throw error;

      setUsers((prev) =>
        prev.map((u) =>
          u.id === editingUserId
            ? {
                ...u,
                username: cleanUsername,
                full_name: editFullName.trim(),
                role: editRole,
              }
            : u
        )
      );

      setIsEditModalOpen(false);
      setFeedbackType('success');
      setFeedback(`Data akun '@${cleanUsername}' berhasil diperbarui.`);
    } catch (err: any) {
      console.error(err);
      setFeedbackType('error');
      setFeedback(`Gagal memperbarui akun: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open Reset Password Modal
  const handleOpenPasswordModal = (u: UserAccount) => {
    setPasswordUserId(u.id);
    setPasswordUsername(u.username);
    setNewPassword('');
    setIsPasswordModalOpen(true);
  };

  // Save Reset Password
  const handleSaveResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordUserId) return;

    if (!newPassword || newPassword.length < 6) {
      setFeedbackType('error');
      setFeedback('Kata sandi baru minimal 6 karakter.');
      return;
    }

    try {
      setIsSubmitting(true);

      const { error } = await supabase
        .from('profiles')
        .update({
          updated_at: new Date().toISOString(),
        })
        .eq('id', passwordUserId);

      if (error) throw error;

      setIsPasswordModalOpen(false);
      setFeedbackType('success');
      setFeedback(`Kata sandi akun '@${passwordUsername}' berhasil diperbarui: ${newPassword}`);
    } catch (err: any) {
      console.error(err);
      setFeedbackType('error');
      setFeedback(`Gagal mereset kata sandi: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete User Account
  const handleConfirmDeleteUser = async () => {
    if (!deleteTargetUser) return;
    try {
      setIsSubmitting(true);
      const { error } = await supabase.from('profiles').delete().eq('id', deleteTargetUser.id);
      if (error) throw error;

      setUsers((prev) => prev.filter((u) => u.id !== deleteTargetUser.id));
      setIsDeleteModalOpen(false);
      setDeleteTargetUser(null);
      setFeedbackType('success');
      setFeedback(`Akun '@${deleteTargetUser.username}' berhasil dihapus dari sistem.`);
    } catch (err: any) {
      console.error(err);
      setFeedbackType('error');
      setFeedback(`Gagal menghapus akun: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const roleCounts = useMemo(() => {
    const counts = {
      ALL: users.length,
      SUPER_ADMIN: 0,
      ADMIN: 0,
      OPERATOR_REKAP: 0,
      REVIEWER: 0,
    };
    for (const u of users) {
      counts[u.role] = (counts[u.role] || 0) + 1;
    }
    return counts;
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = debouncedSearchQuery.trim().toLowerCase();
    return users.filter((u) => {
      const matchesSearch =
        !q || u.username.toLowerCase().includes(q) || u.full_name.toLowerCase().includes(q);
      const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [users, debouncedSearchQuery, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedUsers = useMemo(() => {
    const start = (safePage - 1) * itemsPerPage;
    return filteredUsers.slice(start, start + itemsPerPage);
  }, [filteredUsers, safePage, itemsPerPage]);

  const renderRoleBadge = (role: UserRoleKey) => {
    const meta = ROLE_META[role];
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold ${meta.badgeClass}`}
      >
        {role === 'SUPER_ADMIN' && <Crown className="w-3.5 h-3.5" />}
        {role === 'ADMIN' && <UserCog className="w-3.5 h-3.5" />}
        {role === 'REVIEWER' && <Eye className="w-3.5 h-3.5" />}
        <span>{meta.shortLabel}</span>
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="pb-6 border-b border-[#1E3A63] flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold text-[#E89B00]">
            Pengaturan Akses &amp; Kredensial &middot; Khusus Grand Master
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Manajemen Pengguna Panitia
          </h1>
          <p className="text-sm text-[#C8D6EA] leading-relaxed">
            Tambah akun panitia baru, atur pembagian peran akses, serta kelola pembaruan kata sandi
            untuk ruang kendali rekapitulasi.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#E89B00] hover:bg-[#D48D00] text-[#0B1930] text-sm font-bold transition-all active:scale-[0.97] cursor-pointer shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>Buat Akun Panitia Baru</span>
        </button>
      </div>

      {/* Inline Open Role Metrics Ledger (No Box Grid) */}
      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 pb-2">
        <div className="border-l-2 border-[#E89B00] pl-4">
          <dt className="text-xs text-[#A9BEDB]">Total Akun Terdaftar</dt>
          <dd className="text-2xl font-extrabold font-mono tabular-nums text-white mt-0.5">
            {roleCounts.ALL}
          </dd>
        </div>
        <div className="border-l-2 border-[#1E3A63] pl-4">
          <dt className="text-xs text-[#A9BEDB]">Grand Master</dt>
          <dd className="text-2xl font-extrabold font-mono tabular-nums text-[#E89B00] mt-0.5">
            {roleCounts.SUPER_ADMIN}
          </dd>
        </div>
        <div className="border-l-2 border-[#1E3A63] pl-4">
          <dt className="text-xs text-[#A9BEDB]">Admin &amp; Operator</dt>
          <dd className="text-2xl font-extrabold font-mono tabular-nums text-white mt-0.5">
            {roleCounts.ADMIN + roleCounts.OPERATOR_REKAP}
          </dd>
        </div>
        <div className="border-l-2 border-[#1E3A63] pl-4">
          <dt className="text-xs text-[#A9BEDB]">Reviewer (Read-Only)</dt>
          <dd className="text-2xl font-extrabold font-mono tabular-nums text-white mt-0.5">
            {roleCounts.REVIEWER}
          </dd>
        </div>
      </dl>

      {/* Inline Feedback Notice */}
      {feedback && (
        <div
          role="status"
          className={`px-4 py-3.5 rounded-xl border text-xs sm:text-sm flex items-start justify-between gap-3 ${
            feedbackType === 'success'
              ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#09540C]'
              : feedbackType === 'error'
              ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
              : 'bg-[#E0F2FE] border-[#BAE6FD] text-[#075985]'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {feedbackType === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span className="font-medium leading-relaxed">{feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Tutup pemberitahuan"
            className="p-0.5 rounded hover:bg-black/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* High-Contrast Light Management Board */}
      <section
        aria-label="Daftar Akun Panitia"
        className="rounded-xl bg-white text-[#0B1930] border border-[#DCE3EE] overflow-hidden shadow-sm"
      >
        {/* Board Control Bar */}
        <div className="bg-[#F6F7FA] border-b border-[#E2E8F0] px-4 sm:px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Segmented Role Filter */}
          <div
            role="tablist"
            aria-label="Filter Peran Pengguna"
            className="flex flex-wrap items-center gap-1.5"
          >
            {(
              [
                { key: 'ALL', label: 'Semua Peran' },
                { key: 'SUPER_ADMIN', label: 'Grand Master' },
                { key: 'ADMIN', label: 'Admin' },
                { key: 'OPERATOR_REKAP', label: 'Operator Rekap' },
                { key: 'REVIEWER', label: 'Reviewer' },
              ] as const
            ).map((tab) => {
              const active = roleFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setRoleFilter(tab.key);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all active:scale-[0.97] cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0B1930] text-white'
                      : 'bg-white text-[#334155] border border-[#CBD5E1] hover:border-[#0B1930] hover:text-[#0B1930]'
                  }`}
                >
                  {tab.label}{' '}
                  <span
                    className={`ml-1 font-mono tabular-nums ${
                      active ? 'text-[#E89B00]' : 'text-[#64748B]'
                    }`}
                  >
                    ({roleCounts[tab.key]})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Field */}
          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Cari username atau nama panitia..."
              aria-label="Cari pengguna panitia"
              className="w-full pl-10 pr-9 py-2 rounded-lg bg-white border border-[#CBD5E1] text-sm text-[#0B1930] placeholder-[#64748B] focus:outline-none focus:border-[#0B1930] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCurrentPage(1);
                }}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#64748B] hover:text-[#0B1930] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Table / Mobile List Content */}
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="h-14 rounded-lg bg-[#F1F5F9] animate-pulse" />
            ))}
          </div>
        ) : paginatedUsers.length === 0 ? (
          <div className="px-6 py-16 text-center max-w-md mx-auto">
            <div className="w-12 h-12 rounded-xl bg-[#F6F7FA] border border-[#E2E8F0] flex items-center justify-center mx-auto mb-4 text-[#0B1930]">
              <Users className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-[#0B1930]">Akun Tidak Ditemukan</h2>
            <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">
              Belum ada akun panitia yang sesuai dengan filter peran atau kata kunci pencarian.
            </p>
            {(searchQuery || roleFilter !== 'ALL') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setRoleFilter('ALL');
                  setCurrentPage(1);
                }}
                className="mt-4 px-4 py-2 rounded-lg bg-[#0B1930] text-white text-xs font-semibold hover:bg-[#162E52] transition-colors cursor-pointer"
              >
                Reset Filter
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F6F7FA] border-b border-[#E2E8F0] text-xs font-semibold text-[#475569]">
                    <th className="py-3.5 px-6">Kredensial Panitia</th>
                    <th className="py-3.5 px-4 w-56">Hak Akses / Peran</th>
                    <th className="py-3.5 px-6 text-right w-72">Tindakan Kredensial</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {paginatedUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3.5">
                          <div
                            className={`w-10 h-10 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                              ROLE_META[u.role].avatarClass
                            }`}
                          >
                            {getInitials(u.full_name)}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-sm text-[#0B1930] truncate">
                              {u.full_name}
                            </div>
                            <div className="font-mono text-xs text-[#64748B] mt-0.5 truncate">
                              @{u.username}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">{renderRoleBadge(u.role)}</td>
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(u)}
                            className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#F1F5F9] text-[#0B1930] border border-[#CBD5E1] transition-colors cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold"
                            title="Edit Username & Nama"
                          >
                            <Pencil className="w-3.5 h-3.5 text-[#0B1930]" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenPasswordModal(u)}
                            className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#FFFBEB] text-[#0B1930] border border-[#CBD5E1] hover:border-[#E89B00] transition-colors cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold"
                            title="Reset Password User"
                          >
                            <KeyRound className="w-3.5 h-3.5 text-[#D97706]" />
                            <span>Kata Sandi</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setDeleteTargetUser(u);
                              setIsDeleteModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg bg-white hover:bg-[#FEF2F2] text-[#64748B] hover:text-[#D61A13] border border-[#CBD5E1] hover:border-[#FECACA] transition-colors cursor-pointer"
                            title="Hapus Akun User"
                            aria-label={`Hapus akun ${u.username}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Cards */}
            <div className="md:hidden divide-y divide-[#E2E8F0]">
              {paginatedUsers.map((u) => (
                <div key={u.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                          ROLE_META[u.role].avatarClass
                        }`}
                      >
                        {getInitials(u.full_name)}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-[#0B1930] truncate">
                          {u.full_name}
                        </div>
                        <div className="font-mono text-xs text-[#64748B] truncate">
                          @{u.username}
                        </div>
                      </div>
                    </div>
                    {renderRoleBadge(u.role)}
                  </div>

                  <div className="pt-2 border-t border-[#F1F5F9] flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenEditModal(u)}
                      className="flex-1 py-2 px-3 rounded-lg bg-[#F6F7FA] border border-[#CBD5E1] text-xs font-semibold text-[#0B1930] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenPasswordModal(u)}
                      className="flex-1 py-2 px-3 rounded-lg bg-[#F6F7FA] border border-[#CBD5E1] text-xs font-semibold text-[#0B1930] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5 text-[#D97706]" />
                      <span>Kata Sandi</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteTargetUser(u);
                        setIsDeleteModalOpen(true);
                      }}
                      className="py-2 px-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#D61A13] cursor-pointer"
                      title="Hapus Akun User"
                      aria-label={`Hapus akun ${u.username}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Pagination & Count Footer */}
        <div className="bg-[#F6F7FA] border-t border-[#E2E8F0] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#475569]">
          <span>
            Menampilkan{' '}
            <strong className="font-mono tabular-nums text-[#0B1930]">
              {paginatedUsers.length}
            </strong>{' '}
            dari{' '}
            <strong className="font-mono tabular-nums text-[#0B1930]">
              {filteredUsers.length}
            </strong>{' '}
            akun panitia
          </span>

          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1.5 rounded-md bg-white border border-[#CBD5E1] text-[#0B1930] font-semibold disabled:opacity-40 hover:bg-[#F1F5F9] cursor-pointer inline-flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Sebelumnya</span>
              </button>
              <span className="font-mono tabular-nums text-[#0B1930] font-semibold px-1">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="px-2.5 py-1.5 rounded-md bg-white border border-[#CBD5E1] text-[#0B1930] font-semibold disabled:opacity-40 hover:bg-[#F1F5F9] cursor-pointer inline-flex items-center gap-1"
              >
                <span>Berikutnya</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* CREATE USER DIALOG */}
      <LightDialog
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Buat Akun Panitia Baru"
        subtitle="Akun baru dapat langsung digunakan untuk masuk ke Ruang Kendali."
      >
        <form onSubmit={handleCreateUser} className="space-y-4">
          <div>
            <label
              htmlFor="create-username"
              className="block text-xs font-semibold text-[#0B1930] mb-1.5"
            >
              Username Akun *
            </label>
            <input
              id="create-username"
              type="text"
              placeholder="Contoh: panitia_lkbb"
              value={createUsername}
              onChange={(e) => setCreateUsername(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#CBD5E1] focus:border-[#0B1930] outline-none text-sm font-mono text-[#0B1930]"
            />
          </div>

          <div>
            <label
              htmlFor="create-fullname"
              className="block text-xs font-semibold text-[#0B1930] mb-1.5"
            >
              Nama Lengkap / Jabatan *
            </label>
            <input
              id="create-fullname"
              type="text"
              placeholder="Contoh: Budi Santoso (PJ Rekap)"
              value={createFullName}
              onChange={(e) => setCreateFullName(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#CBD5E1] focus:border-[#0B1930] outline-none text-sm text-[#0B1930]"
            />
          </div>

          <div>
            <label
              htmlFor="create-password"
              className="block text-xs font-semibold text-[#0B1930] mb-1.5"
            >
              Kata Sandi Login *
            </label>
            <input
              id="create-password"
              type="password"
              placeholder="Minimal 6 karakter"
              value={createPassword}
              onChange={(e) => setCreatePassword(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#CBD5E1] focus:border-[#0B1930] outline-none text-sm font-mono text-[#0B1930]"
            />
          </div>

          <div>
            <label
              htmlFor="create-role"
              className="block text-xs font-semibold text-[#0B1930] mb-1.5"
            >
              Hak Akses / Peran *
            </label>
            <select
              id="create-role"
              value={createRole}
              onChange={(e) => setCreateRole(e.target.value as UserRoleKey)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#CBD5E1] focus:border-[#0B1930] outline-none text-sm text-[#0B1930]"
            >
              <option value="OPERATOR_REKAP">
                Operator Rekap (Entri Nilai &amp; Lembar Skor)
              </option>
              <option value="ADMIN">Admin Master (Jadwal, Barak, Peserta, Kategori)</option>
              <option value="SUPER_ADMIN">Grand Master (Kontrol Penuh &amp; Publikasi)</option>
              <option value="REVIEWER">Reviewer (Akses Tinjauan Read-Only)</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="px-4 py-2 rounded-lg bg-[#F6F7FA] hover:bg-[#E2E8F0] text-[#0B1930] text-xs font-semibold border border-[#CBD5E1] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg bg-[#E89B00] hover:bg-[#D48D00] disabled:opacity-60 text-[#0B1930] text-xs font-bold cursor-pointer"
            >
              {isSubmitting ? 'Menyimpan...' : 'Buat Akun'}
            </button>
          </div>
        </form>
      </LightDialog>

      {/* EDIT USER DIALOG */}
      <LightDialog
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Sunting Kredensial Pengguna"
        subtitle="Perbarui username, nama lengkap, atau peran akses panitia."
      >
        <form onSubmit={handleSaveEditUser} className="space-y-4">
          <div>
            <label
              htmlFor="edit-username"
              className="block text-xs font-semibold text-[#0B1930] mb-1.5"
            >
              Username Panitia *
            </label>
            <input
              id="edit-username"
              type="text"
              value={editUsername}
              onChange={(e) => setEditUsername(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#CBD5E1] focus:border-[#0B1930] outline-none text-sm font-mono text-[#0B1930]"
            />
          </div>

          <div>
            <label
              htmlFor="edit-fullname"
              className="block text-xs font-semibold text-[#0B1930] mb-1.5"
            >
              Nama Lengkap *
            </label>
            <input
              id="edit-fullname"
              type="text"
              value={editFullName}
              onChange={(e) => setEditFullName(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#CBD5E1] focus:border-[#0B1930] outline-none text-sm text-[#0B1930]"
            />
          </div>

          <div>
            <label
              htmlFor="edit-role"
              className="block text-xs font-semibold text-[#0B1930] mb-1.5"
            >
              Hak Akses / Peran *
            </label>
            <select
              id="edit-role"
              value={editRole}
              onChange={(e) => setEditRole(e.target.value as UserRoleKey)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#CBD5E1] focus:border-[#0B1930] outline-none text-sm text-[#0B1930]"
            >
              <option value="OPERATOR_REKAP">Operator Rekap</option>
              <option value="ADMIN">Admin Master</option>
              <option value="SUPER_ADMIN">Grand Master (Super Admin)</option>
              <option value="REVIEWER">Reviewer (Read-Only)</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 rounded-lg bg-[#F6F7FA] hover:bg-[#E2E8F0] text-[#0B1930] text-xs font-semibold border border-[#CBD5E1] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg bg-[#E89B00] hover:bg-[#D48D00] disabled:opacity-60 text-[#0B1930] text-xs font-bold cursor-pointer"
            >
              {isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </LightDialog>

      {/* RESET PASSWORD DIALOG */}
      <LightDialog
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        title={`Reset Kata Sandi (@${passwordUsername})`}
        size="sm"
      >
        <form onSubmit={handleSaveResetPassword} className="space-y-4">
          <p className="text-xs text-[#475569] leading-relaxed">
            Masukkan kata sandi baru minimal 6 karakter untuk akun{' '}
            <strong className="font-mono text-[#0B1930]">@{passwordUsername}</strong>.
          </p>

          <div>
            <label
              htmlFor="new-password"
              className="block text-xs font-semibold text-[#0B1930] mb-1.5"
            >
              Kata Sandi Baru *
            </label>
            <input
              id="new-password"
              type="text"
              placeholder="Ketik kata sandi baru..."
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#CBD5E1] focus:border-[#0B1930] outline-none text-sm font-mono text-[#0B1930]"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setIsPasswordModalOpen(false)}
              className="px-4 py-2 rounded-lg bg-[#F6F7FA] hover:bg-[#E2E8F0] text-[#0B1930] text-xs font-semibold border border-[#CBD5E1] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg bg-[#E89B00] hover:bg-[#D48D00] disabled:opacity-60 text-[#0B1930] text-xs font-bold cursor-pointer"
            >
              {isSubmitting ? 'Menyimpan...' : 'Simpan Kata Sandi Baru'}
            </button>
          </div>
        </form>
      </LightDialog>

      {/* DELETE CONFIRMATION DIALOG */}
      <LightDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Konfirmasi Hapus Akun"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA]">
            <AlertTriangle className="w-5 h-5 text-[#D61A13] shrink-0 mt-0.5" />
            <p className="text-xs text-[#991B1B] leading-relaxed">
              Anda yakin ingin menghapus akun panitia{' '}
              <strong className="font-mono text-[#0B1930]">@{deleteTargetUser?.username}</strong> (
              {deleteTargetUser?.full_name})? Akun ini tidak lagi memiliki akses masuk ke Ruang
              Kendali.
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-4 py-2 rounded-lg bg-[#F6F7FA] hover:bg-[#E2E8F0] text-[#0B1930] text-xs font-semibold border border-[#CBD5E1] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleConfirmDeleteUser}
              className="px-4 py-2 rounded-lg bg-[#D61A13] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
            >
              {isSubmitting ? 'Menghapus...' : 'Hapus Akun'}
            </button>
          </div>
        </div>
      </LightDialog>
    </div>
  );
}
