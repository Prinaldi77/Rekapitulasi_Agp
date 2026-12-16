'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';

export type UserRoleKey = 'SUPER_ADMIN' | 'ADMIN' | 'OPERATOR_REKAP' | 'REVIEWER';

export interface UserAccount {
  id: string;
  username: string;
  full_name: string;
  role: UserRoleKey;
  created_at?: string;
}

const ROLE_OPTIONS: { value: UserRoleKey; createLabel: string; editLabel: string }[] = [
  {
    value: 'OPERATOR_REKAP',
    createLabel: 'Operator Rekap (Entri Nilai & Lembar Skor)',
    editLabel: 'Operator Rekap',
  },
  {
    value: 'ADMIN',
    createLabel: 'Admin Master (Jadwal, Barak, Peserta, Kategori)',
    editLabel: 'Admin Master',
  },
  {
    value: 'SUPER_ADMIN',
    createLabel: 'Grand Master (Kontrol Penuh & Publikasi)',
    editLabel: 'Grand Master (Super Admin)',
  },
  {
    value: 'REVIEWER',
    createLabel: 'Reviewer (Akses Tinjauan Read-Only)',
    editLabel: 'Reviewer (Read-Only)',
  },
];

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#CBD5E1] focus:border-[#0B1930] outline-none text-sm text-[#0B1930]';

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

function DialogFooter({
  onCancel,
  submitLabel,
  loadingLabel,
  isSubmitting,
  variant = 'primary',
  onConfirm,
}: {
  onCancel: () => void;
  submitLabel: string;
  loadingLabel: string;
  isSubmitting: boolean;
  variant?: 'primary' | 'danger';
  onConfirm?: () => void;
}) {
  return (
    <div className="flex justify-end gap-3 pt-4 border-t border-[#E2E8F0]">
      <button
        type="button"
        onClick={onCancel}
        className="px-4 py-2 rounded-lg bg-[#F6F7FA] hover:bg-[#E2E8F0] text-[#0B1930] text-xs font-semibold border border-[#CBD5E1] cursor-pointer"
      >
        Batal
      </button>
      <button
        type={onConfirm ? 'button' : 'submit'}
        disabled={isSubmitting}
        onClick={onConfirm}
        className={
          variant === 'danger'
            ? 'px-4 py-2 rounded-lg bg-[#D61A13] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-xs font-bold cursor-pointer'
            : 'px-4 py-2 rounded-lg bg-[#E89B00] hover:bg-[#D48D00] disabled:opacity-60 text-[#0B1930] text-xs font-bold cursor-pointer'
        }
      >
        {isSubmitting ? loadingLabel : submitLabel}
      </button>
    </div>
  );
}

export function CreateUserModal({
  isOpen,
  onClose,
  username,
  onUsernameChange,
  fullName,
  onFullNameChange,
  password,
  onPasswordChange,
  role,
  onRoleChange,
  isSubmitting,
  onSubmit,
}: {
  isOpen: boolean;
  onClose: () => void;
  username: string;
  onUsernameChange: (v: string) => void;
  fullName: string;
  onFullNameChange: (v: string) => void;
  password: string;
  onPasswordChange: (v: string) => void;
  role: UserRoleKey;
  onRoleChange: (v: UserRoleKey) => void;
  isSubmitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <LightDialog
      isOpen={isOpen}
      onClose={onClose}
      title="Buat Akun Panitia Baru"
      subtitle="Akun baru dapat langsung digunakan untuk masuk ke Ruang Kendali."
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="create-username" className="block text-xs font-semibold text-[#0B1930] mb-1.5">
            Username Akun *
          </label>
          <input
            id="create-username"
            type="text"
            placeholder="Contoh: panitia_lkbb"
            value={username}
            onChange={(e) => onUsernameChange(e.target.value)}
            required
            className={`${INPUT_CLASS} font-mono`}
          />
        </div>

        <div>
          <label htmlFor="create-fullname" className="block text-xs font-semibold text-[#0B1930] mb-1.5">
            Nama Lengkap / Jabatan *
          </label>
          <input
            id="create-fullname"
            type="text"
            placeholder="Contoh: Budi Santoso (PJ Rekap)"
            value={fullName}
            onChange={(e) => onFullNameChange(e.target.value)}
            required
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="create-password" className="block text-xs font-semibold text-[#0B1930] mb-1.5">
            Kata Sandi Login *
          </label>
          <input
            id="create-password"
            type="password"
            placeholder="Minimal 6 karakter"
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
            required
            className={`${INPUT_CLASS} font-mono`}
          />
        </div>

        <div>
          <label htmlFor="create-role" className="block text-xs font-semibold text-[#0B1930] mb-1.5">
            Hak Akses / Peran *
          </label>
          <select
            id="create-role"
            value={role}
            onChange={(e) => onRoleChange(e.target.value as UserRoleKey)}
            className={INPUT_CLASS}
          >
            {ROLE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.createLabel}
              </option>
            ))}
          </select>
        </div>

        <DialogFooter
          onCancel={onClose}
          submitLabel="Buat Akun"
          loadingLabel="Menyimpan..."
          isSubmitting={isSubmitting}
        />
      </form>
    </LightDialog>
  );
}

export function EditUserModal({
  isOpen,
  onClose,
  username,
  onUsernameChange,
  fullName,
  onFullNameChange,
  role,
  onRoleChange,
  isSubmitting,
  onSubmit,
}: {
  isOpen: boolean;
  onClose: () => void;
  username: string;
  onUsernameChange: (v: string) => void;
  fullName: string;
  onFullNameChange: (v: string) => void;
  role: UserRoleKey;
  onRoleChange: (v: UserRoleKey) => void;
  isSubmitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <LightDialog
      isOpen={isOpen}
      onClose={onClose}
      title="Sunting Kredensial Pengguna"
      subtitle="Perbarui username, nama lengkap, atau peran akses panitia."
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="edit-username" className="block text-xs font-semibold text-[#0B1930] mb-1.5">
            Username Panitia *
          </label>
          <input
            id="edit-username"
            type="text"
            value={username}
            onChange={(e) => onUsernameChange(e.target.value)}
            required
            className={`${INPUT_CLASS} font-mono`}
          />
        </div>

        <div>
          <label htmlFor="edit-fullname" className="block text-xs font-semibold text-[#0B1930] mb-1.5">
            Nama Lengkap *
          </label>
          <input
            id="edit-fullname"
            type="text"
            value={fullName}
            onChange={(e) => onFullNameChange(e.target.value)}
            required
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="edit-role" className="block text-xs font-semibold text-[#0B1930] mb-1.5">
            Hak Akses / Peran *
          </label>
          <select
            id="edit-role"
            value={role}
            onChange={(e) => onRoleChange(e.target.value as UserRoleKey)}
            className={INPUT_CLASS}
          >
            {ROLE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.editLabel}
              </option>
            ))}
          </select>
        </div>

        <DialogFooter
          onCancel={onClose}
          submitLabel="Simpan Perubahan"
          loadingLabel="Menyimpan..."
          isSubmitting={isSubmitting}
        />
      </form>
    </LightDialog>
  );
}

export function ResetPasswordModal({
  isOpen,
  onClose,
  username,
  newPassword,
  onNewPasswordChange,
  isSubmitting,
  onSubmit,
}: {
  isOpen: boolean;
  onClose: () => void;
  username: string;
  newPassword: string;
  onNewPasswordChange: (v: string) => void;
  isSubmitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <LightDialog
      isOpen={isOpen}
      onClose={onClose}
      title={`Reset Kata Sandi (@${username})`}
      size="sm"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <p className="text-xs text-[#475569] leading-relaxed">
          Masukkan kata sandi baru minimal 6 karakter untuk akun{' '}
          <strong className="font-mono text-[#0B1930]">@{username}</strong>.
        </p>

        <div>
          <label htmlFor="new-password" className="block text-xs font-semibold text-[#0B1930] mb-1.5">
            Kata Sandi Baru *
          </label>
          <input
            id="new-password"
            type="text"
            placeholder="Ketik kata sandi baru..."
            value={newPassword}
            onChange={(e) => onNewPasswordChange(e.target.value)}
            required
            className={`${INPUT_CLASS} font-mono`}
          />
        </div>

        <DialogFooter
          onCancel={onClose}
          submitLabel="Simpan Kata Sandi Baru"
          loadingLabel="Menyimpan..."
          isSubmitting={isSubmitting}
        />
      </form>
    </LightDialog>
  );
}

export function DeleteUserModal({
  isOpen,
  onClose,
  targetUser,
  isSubmitting,
  onConfirm,
}: {
  isOpen: boolean;
  onClose: () => void;
  targetUser: UserAccount | null;
  isSubmitting: boolean;
  onConfirm: () => void;
}) {
  return (
    <LightDialog
      isOpen={isOpen}
      onClose={onClose}
      title="Konfirmasi Hapus Akun"
      size="sm"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA]">
          <AlertTriangle className="w-5 h-5 text-[#D61A13] shrink-0 mt-0.5" />
          <p className="text-xs text-[#991B1B] leading-relaxed">
            Anda yakin ingin menghapus akun panitia{' '}
            <strong className="font-mono text-[#0B1930]">@{targetUser?.username}</strong> (
            {targetUser?.full_name})? Akun ini tidak lagi memiliki akses masuk ke Ruang Kendali.
          </p>
        </div>

        <DialogFooter
          onCancel={onClose}
          submitLabel="Hapus Akun"
          loadingLabel="Menghapus..."
          isSubmitting={isSubmitting}
          variant="danger"
          onConfirm={onConfirm}
        />
      </div>
    </LightDialog>
  );
}
