'use client';

import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button, Input, Modal } from '@/components/ui';

export type ParticipantModalCompType = 'LKBB' | 'PRAMUKA_REGU' | 'LOMBA_SEKOLAH';

export interface ParticipantCategoryOption {
  id: string;
  level: string;
  competition_name: string;
}

const COMP_TYPE_BUTTONS: {
  key: ParticipantModalCompType;
  label: string;
  defaultGender: string;
}[] = [
  { key: 'LKBB', label: 'LKBB (Sekolah)', defaultGender: 'CAMPURAN' },
  { key: 'PRAMUKA_REGU', label: 'Regu Pramuka', defaultGender: 'PI' },
  { key: 'LOMBA_SEKOLAH', label: 'Lomba Sekolah', defaultGender: 'CAMPURAN' },
];

export function ParticipantFormModal({
  isOpen,
  onClose,
  editingId,
  compType,
  onCompTypeChange,
  participantNo,
  onParticipantNoChange,
  schoolName,
  onSchoolNameChange,
  teamName,
  onTeamNameChange,
  gender,
  onGenderChange,
  categoryId,
  onCategoryIdChange,
  filteredCategoryOptions,
  isSubmitting,
  onSubmit,
}: {
  isOpen: boolean;
  onClose: () => void;
  editingId: string | null;
  compType: ParticipantModalCompType;
  onCompTypeChange: (nextType: ParticipantModalCompType, defaultGender: string) => void;
  participantNo: string;
  onParticipantNoChange: (v: string) => void;
  schoolName: string;
  onSchoolNameChange: (v: string) => void;
  teamName: string;
  onTeamNameChange: (v: string) => void;
  gender: string;
  onGenderChange: (v: string) => void;
  categoryId: string;
  onCategoryIdChange: (v: string) => void;
  filteredCategoryOptions: ParticipantCategoryOption[];
  isSubmitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingId ? 'Sunting Data Peserta' : 'Input Kontingen Baru'}
    >
      <form onSubmit={onSubmit} className="space-y-4 pt-2">
        <div className="p-3 rounded-xl bg-[#071121] border border-white/[0.06] space-y-2">
          <span className="text-xs font-mono text-[#C8D6EA] uppercase tracking-wider block">
            Pilih Bidang &amp; Format Lomba:
          </span>
          <div className="grid grid-cols-3 gap-2">
            {COMP_TYPE_BUTTONS.map((btn) => (
              <button
                key={btn.key}
                type="button"
                onClick={() => onCompTypeChange(btn.key, btn.defaultGender)}
                className={`px-2.5 py-2 rounded-lg text-xs font-mono transition-all cursor-pointer text-center ${
                  compType === btn.key
                    ? 'bg-[#1E3A63] text-[#E89B00] border border-[#E89B00]/30'
                    : 'bg-[#112340] text-[#C8D6EA] border border-white/[0.06] hover:text-white'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        <Input
          id="participant-no"
          label={
            compType === 'LKBB'
              ? 'Nomor Dada LKBB *'
              : compType === 'PRAMUKA_REGU'
              ? 'Nomor Regu Pramuka *'
              : 'Nomor Kontingen Sekolah *'
          }
          placeholder={
            compType === 'LKBB'
              ? 'Contoh: A-01 / SD-05'
              : compType === 'PRAMUKA_REGU'
              ? 'Contoh: REG-01 / P-02'
              : 'Contoh: K-01'
          }
          value={participantNo}
          onChange={(e) => onParticipantNoChange(e.target.value)}
          required
          className="font-mono"
        />

        <Input
          id="school-name"
          label={
            compType === 'PRAMUKA_REGU'
              ? 'Pangkalan Sekolah / Gudep *'
              : 'Pangkalan Sekolah / Instansi *'
          }
          placeholder="Contoh: SMAN 1 BANDUNG"
          value={schoolName}
          onChange={(e) => onSchoolNameChange(e.target.value)}
          required
        />

        {compType === 'PRAMUKA_REGU' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              id="team-name"
              label="Nama Regu Pramuka *"
              placeholder="Contoh: REGU MAWAR / REGU ELANG"
              value={teamName}
              onChange={(e) => onTeamNameChange(e.target.value)}
              required
            />

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-[#C8D6EA] uppercase tracking-wider">
                Satuan Gender Regu *
              </label>
              <select
                value={gender}
                onChange={(e) => onGenderChange(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-white/[0.08] bg-[#071121] text-xs font-medium text-white focus:border-[#56c2ff] outline-none"
              >
                <option value="PI">REGU PUTERI (PI)</option>
                <option value="PA">REGU PUTERA (PA)</option>
                <option value="CAMPURAN">REGU CAMPURAN</option>
              </select>
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-xs font-mono text-[#C8D6EA] uppercase tracking-wider">
            Kategori &amp; Mata Lomba *
          </label>
          <select
            value={categoryId}
            onChange={(e) => onCategoryIdChange(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-white/[0.08] bg-[#071121] text-xs font-medium text-white focus:border-[#56c2ff] outline-none"
          >
            {filteredCategoryOptions.map((c) => (
              <option key={c.id} value={c.id}>
                [{c.level}] {c.competition_name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-white/[0.06]">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
            {editingId ? 'Simpan Perubahan' : 'Tambah Peserta'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export function DeleteParticipantModal({
  isOpen,
  onClose,
  schoolName,
  participantNo,
  isSubmitting,
  onConfirm,
}: {
  isOpen: boolean;
  onClose: () => void;
  schoolName?: string;
  participantNo?: string;
  isSubmitting: boolean;
  onConfirm: () => void;
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Konfirmasi Hapus Peserta" size="sm">
      <div className="space-y-4 pt-2">
        <div className="flex items-start gap-3 p-3 rounded-lg bg-[#071121] border border-white/[0.06]">
          <AlertTriangle className="w-5 h-5 text-[#E89B00] shrink-0 mt-0.5" />
          <p className="text-xs text-[#C8D6EA] leading-relaxed">
            Apakah Anda yakin ingin menghapus data kontingen{' '}
            <strong className="font-medium text-white">{schoolName}</strong> ({participantNo})
            dari database?
          </p>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-white/[0.06]">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Batal
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            isLoading={isSubmitting}
            onClick={onConfirm}
          >
            Hapus Peserta
          </Button>
        </div>
      </div>
    </Modal>
  );
}
