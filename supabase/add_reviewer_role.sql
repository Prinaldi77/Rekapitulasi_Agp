-- ==============================================================================
-- LANGKAH 2 (JALANKAN SETELAH add_reviewer_role_step1_enum.sql BERHASIL DI-RUN)
-- KIRANI AGP-III — PENGETATAN RLS READ-ONLY & SEED AKUN REVIEWER
-- ==============================================================================

-- 1. Fungsi helper SECURITY DEFINER: hanya GRAND_MASTER dan OPERATOR yang boleh menulis data
CREATE OR REPLACE FUNCTION public.is_writable_staff()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role IN ('GRAND_MASTER', 'OPERATOR')
  );
$$;

-- 2. Perbarui trigger handle_new_user agar mengenali role REVIEWER
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  resolved_role public.user_role;
  raw_role TEXT;
  raw_username TEXT;
BEGIN
  raw_role := UPPER(COALESCE(NEW.raw_user_meta_data->>'role', ''));
  raw_username := LOWER(COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)));

  IF raw_role IN ('GRAND_MASTER', 'SUPER_ADMIN') OR raw_username IN ('grandmaster', 'superadmin') THEN
    resolved_role := 'GRAND_MASTER'::public.user_role;
  ELSIF raw_role = 'REVIEWER' OR raw_username LIKE 'reviewer%' THEN
    resolved_role := 'REVIEWER'::public.user_role;
  ELSE
    resolved_role := 'OPERATOR'::public.user_role;
  END IF;

  INSERT INTO public.profiles (id, username, full_name, role)
  VALUES (
    NEW.id,
    raw_username,
    COALESCE(NEW.raw_user_meta_data->>'full_name', raw_username),
    resolved_role
  )
  ON CONFLICT (id) DO UPDATE SET
    username = EXCLUDED.username,
    full_name = EXCLUDED.full_name,
    role = EXCLUDED.role;

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3. Perketat Row Level Security (RLS):
--    REVIEWER diizinkan SELECT (baca) untuk meninjau data internal,
--    namun INSERT / UPDATE / DELETE hanya diizinkan bagi GRAND_MASTER dan OPERATOR.

-- CATEGORIES
DROP POLICY IF EXISTS "Panitia Manage Categories" ON public.categories;
DROP POLICY IF EXISTS "Staff Write Categories" ON public.categories;
DROP POLICY IF EXISTS "Staff Update Categories" ON public.categories;
DROP POLICY IF EXISTS "Staff Delete Categories" ON public.categories;
CREATE POLICY "Staff Write Categories" ON public.categories FOR INSERT WITH CHECK (public.is_writable_staff());
CREATE POLICY "Staff Update Categories" ON public.categories FOR UPDATE USING (public.is_writable_staff()) WITH CHECK (public.is_writable_staff());
CREATE POLICY "Staff Delete Categories" ON public.categories FOR DELETE USING (public.is_writable_staff());

-- PROFILES
DROP POLICY IF EXISTS "Panitia Read Profiles" ON public.profiles;
DROP POLICY IF EXISTS "Panitia Manage Profiles" ON public.profiles;
DROP POLICY IF EXISTS "Staff Write Profiles" ON public.profiles;
DROP POLICY IF EXISTS "Staff Update Profiles" ON public.profiles;
DROP POLICY IF EXISTS "Staff Delete Profiles" ON public.profiles;
CREATE POLICY "Panitia Read Profiles" ON public.profiles FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Staff Write Profiles" ON public.profiles FOR INSERT WITH CHECK (public.is_writable_staff());
CREATE POLICY "Staff Update Profiles" ON public.profiles FOR UPDATE USING (public.is_writable_staff()) WITH CHECK (public.is_writable_staff());
CREATE POLICY "Staff Delete Profiles" ON public.profiles FOR DELETE USING (public.is_writable_staff());

-- CRITERIA
DROP POLICY IF EXISTS "Panitia Manage Criteria" ON public.criteria;
DROP POLICY IF EXISTS "Staff Write Criteria" ON public.criteria;
DROP POLICY IF EXISTS "Staff Update Criteria" ON public.criteria;
DROP POLICY IF EXISTS "Staff Delete Criteria" ON public.criteria;
CREATE POLICY "Staff Write Criteria" ON public.criteria FOR INSERT WITH CHECK (public.is_writable_staff());
CREATE POLICY "Staff Update Criteria" ON public.criteria FOR UPDATE USING (public.is_writable_staff()) WITH CHECK (public.is_writable_staff());
CREATE POLICY "Staff Delete Criteria" ON public.criteria FOR DELETE USING (public.is_writable_staff());

-- PARTICIPANTS
DROP POLICY IF EXISTS "Panitia Manage Participants" ON public.participants;
DROP POLICY IF EXISTS "Staff Write Participants" ON public.participants;
DROP POLICY IF EXISTS "Staff Update Participants" ON public.participants;
DROP POLICY IF EXISTS "Staff Delete Participants" ON public.participants;
CREATE POLICY "Staff Write Participants" ON public.participants FOR INSERT WITH CHECK (public.is_writable_staff());
CREATE POLICY "Staff Update Participants" ON public.participants FOR UPDATE USING (public.is_writable_staff()) WITH CHECK (public.is_writable_staff());
CREATE POLICY "Staff Delete Participants" ON public.participants FOR DELETE USING (public.is_writable_staff());

-- SCORES
DROP POLICY IF EXISTS "Panitia Manage Scores" ON public.scores;
DROP POLICY IF EXISTS "Authenticated Read All Scores" ON public.scores;
DROP POLICY IF EXISTS "Staff Write Scores" ON public.scores;
DROP POLICY IF EXISTS "Staff Update Scores" ON public.scores;
DROP POLICY IF EXISTS "Staff Delete Scores" ON public.scores;
CREATE POLICY "Authenticated Read All Scores" ON public.scores FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Staff Write Scores" ON public.scores FOR INSERT WITH CHECK (public.is_writable_staff());
CREATE POLICY "Staff Update Scores" ON public.scores FOR UPDATE USING (public.is_writable_staff()) WITH CHECK (public.is_writable_staff());
CREATE POLICY "Staff Delete Scores" ON public.scores FOR DELETE USING (public.is_writable_staff());

-- SCHEDULES
DROP POLICY IF EXISTS "Panitia Manage Schedules" ON public.schedules;
DROP POLICY IF EXISTS "Staff Write Schedules" ON public.schedules;
DROP POLICY IF EXISTS "Staff Update Schedules" ON public.schedules;
DROP POLICY IF EXISTS "Staff Delete Schedules" ON public.schedules;
CREATE POLICY "Staff Write Schedules" ON public.schedules FOR INSERT WITH CHECK (public.is_writable_staff());
CREATE POLICY "Staff Update Schedules" ON public.schedules FOR UPDATE USING (public.is_writable_staff()) WITH CHECK (public.is_writable_staff());
CREATE POLICY "Staff Delete Schedules" ON public.schedules FOR DELETE USING (public.is_writable_staff());

-- BARACKS
DROP POLICY IF EXISTS "Panitia Manage Baracks" ON public.baracks;
DROP POLICY IF EXISTS "Staff Write Baracks" ON public.baracks;
DROP POLICY IF EXISTS "Staff Update Baracks" ON public.baracks;
DROP POLICY IF EXISTS "Staff Delete Baracks" ON public.baracks;
CREATE POLICY "Staff Write Baracks" ON public.baracks FOR INSERT WITH CHECK (public.is_writable_staff());
CREATE POLICY "Staff Update Baracks" ON public.baracks FOR UPDATE USING (public.is_writable_staff()) WITH CHECK (public.is_writable_staff());
CREATE POLICY "Staff Delete Baracks" ON public.baracks FOR DELETE USING (public.is_writable_staff());

-- 4. Seed Akun Reviewer (Read-Only) lengkap dengan kolom token GoTrue & auth.identities
--    Catatan: Ganti placeholder email dan kata sandi sebelum mengeksekusi script di Supabase SQL Editor.
DO $$
DECLARE
  v_user_id UUID;
BEGIN
  SELECT id INTO v_user_id FROM auth.users WHERE email = 'reviewer@example.invalid' LIMIT 1;

  IF v_user_id IS NULL THEN
    v_user_id := 'e3333333-3333-3333-3333-333333333333'::uuid;

    INSERT INTO auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      confirmation_token,
      recovery_token,
      email_change_token_new,
      email_change,
      raw_app_meta_data,
      raw_user_meta_data,
      is_super_admin,
      created_at,
      updated_at
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      v_user_id,
      'authenticated',
      'authenticated',
      'reviewer@example.invalid',
      crypt('<GANTI_DENGAN_PASSWORD_AMAN>', gen_salt('bf')),
      now(),
      '',
      '',
      '',
      '',
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"username":"reviewer","full_name":"Reviewer Penilai (Read-Only)","role":"REVIEWER"}'::jsonb,
      false,
      now(),
      now()
    );
  ELSE
    UPDATE auth.users
    SET
      encrypted_password = crypt('<GANTI_DENGAN_PASSWORD_AMAN>', gen_salt('bf')),
      email_confirmed_at = COALESCE(email_confirmed_at, now()),
      confirmation_token = COALESCE(confirmation_token, ''),
      recovery_token = COALESCE(recovery_token, ''),
      email_change_token_new = COALESCE(email_change_token_new, ''),
      email_change = COALESCE(email_change, ''),
      raw_user_meta_data = '{"username":"reviewer","full_name":"Reviewer Penilai (Read-Only)","role":"REVIEWER"}'::jsonb,
      updated_at = now()
    WHERE id = v_user_id;
  END IF;

  INSERT INTO auth.identities (
    id,
    user_id,
    provider_id,
    identity_data,
    provider,
    last_sign_in_at,
    created_at,
    updated_at
  ) VALUES (
    gen_random_uuid(),
    v_user_id,
    v_user_id::text,
    jsonb_build_object('sub', v_user_id::text, 'email', 'reviewer@example.invalid'),
    'email',
    now(),
    now(),
    now()
  )
  ON CONFLICT (provider_id, provider) DO NOTHING;

  INSERT INTO public.profiles (id, username, full_name, role)
  VALUES (
    v_user_id,
    'reviewer',
    'Reviewer Penilai (Read-Only)',
    'REVIEWER'::public.user_role
  )
  ON CONFLICT (id) DO UPDATE SET
    username = EXCLUDED.username,
    full_name = EXCLUDED.full_name,
    role = 'REVIEWER'::public.user_role;
END $$;
