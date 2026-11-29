-- ==============================================================================
-- LANGKAH 1 (JALANKAN PERTAMA DI SUPABASE SQL EDITOR)
-- PostgreSQL mewajibkan penambahan nilai ENUM baru di-commit terlebih dahulu
-- sebelum bisa dipakai pada INSERT/UPDATE di transaksi berikutnya.
-- ==============================================================================

ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'REVIEWER';
