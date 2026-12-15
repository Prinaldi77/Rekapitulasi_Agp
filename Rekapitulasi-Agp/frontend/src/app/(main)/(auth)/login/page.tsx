'use client';

import { useState, Suspense, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import {
  ArrowLeft,
  ChevronRight,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
  Lock,
  Loader2,
} from 'lucide-react';

function LoginForm() {
  const searchParams = useSearchParams();
  const customRedirect = searchParams.get('redirectTo') || searchParams.get('redirect');

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [success, setSuccess] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const savedIdentifier = localStorage.getItem('agp_remember_user');
    if (savedIdentifier) {
      setIdentifier(savedIdentifier);
      setRememberMe(true);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');

    const trimmedInput = identifier.trim().toLowerCase();
    if (!trimmedInput || !password) {
      setErrorMessage('Harap isi email atau username serta kata sandi Anda.');
      setLoading(false);
      return;
    }

    const normalizedEmail = trimmedInput.includes('@')
      ? trimmedInput
      : `${trimmedInput}@email.com`;

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (error) {
        setErrorMessage(
          'Email/username atau kata sandi tidak sesuai. Pastikan akun telah terdaftar sebagai panitia resmi.'
        );
        setLoading(false);
        return;
      }

      if (data?.session) {
        try {
          const { user } = data.session;
          const userId = user.id;
          const rawUsername =
            user.user_metadata?.username || normalizedEmail.split('@')[0];
          const cleanUsername = rawUsername.toLowerCase().replace(/[^a-z0-9_]/g, '');

          const { data: existingProfile } = await supabase
            .from('profiles')
            .select('id, username, full_name, role')
            .eq('id', userId)
            .maybeSingle();

          if (!existingProfile) {
            const fullNameVal = user.user_metadata?.full_name || cleanUsername;
            const dbRole =
              cleanUsername.startsWith('reviewer') ||
              user.user_metadata?.role === 'REVIEWER'
                ? 'REVIEWER'
                : cleanUsername === 'superadmin' ||
                    cleanUsername === 'grandmaster' ||
                    user.user_metadata?.role === 'SUPER_ADMIN' ||
                    user.user_metadata?.role === 'GRAND_MASTER'
                  ? 'GRAND_MASTER'
                  : 'OPERATOR';

            await supabase.from('profiles').upsert({
              id: userId,
              username: cleanUsername,
              full_name: fullNameVal,
              role: dbRole,
            });
          }
        } catch (profileErr) {
          console.error('Sinkronisasi profil login:', profileErr);
        }

        if (rememberMe) {
          localStorage.setItem('agp_remember_user', identifier.trim());
        } else {
          localStorage.removeItem('agp_remember_user');
        }

        setSuccess(true);
        const targetUrl = customRedirect || '/admin';

        setTimeout(() => {
          window.location.href = targetUrl;
        }, 700);
      }
    } catch (err: any) {
      console.error('Kesalahan Autentikasi:', err);
      setErrorMessage(
        'Gagal terhubung ke server autentikasi. Silakan periksa koneksi internet Anda.'
      );
      setLoading(false);
    }
  };

  if (success) {
    return (
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="w-full max-w-[440px] rounded-xl bg-white border border-[#DCE3EE] p-8 text-center space-y-5 shadow-sm"
      >
        <div className="w-14 h-14 rounded-xl bg-[#DCFCE7] border border-[#BBF7D0] flex items-center justify-center mx-auto">
          <ShieldCheck className="w-7 h-7 text-[#09540C]" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-xl font-extrabold text-[#0B1930] tracking-tight">
            Otorisasi Berhasil
          </h2>
          <p className="text-sm text-[#475569] leading-relaxed">
            Selamat bertugas. Mengalihkan Anda ke Ruang Kendali Rekapitulasi AGP IV 2027...
          </p>
        </div>
        <div className="w-full h-1.5 rounded-full bg-[#E2E8F0] overflow-hidden">
          <div className="h-full w-2/3 bg-[#E89B00] rounded-full" />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="w-full max-w-[440px]"
    >
      {/* Form Header */}
      <div className="mb-6">
        <p className="text-xs font-semibold text-[#09540C] mb-1">
          Akses Terbatas Panitia &amp; Operator
        </p>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1930] tracking-tight">
          Masuk ke Ruang Kendali
        </h2>
        <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">
          Gunakan email atau username resmi yang telah didaftarkan oleh koordinator panitia.
        </p>
      </div>

      {/* High-Contrast Light Authentication Card */}
      <div className="rounded-xl bg-white border border-[#DCE3EE] p-6 sm:p-8 shadow-sm">
        {errorMessage && (
          <div
            role="alert"
            className="mb-5 p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-xs flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 text-[#D61A13] shrink-0 mt-0.5" />
            <span className="leading-relaxed">{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label
              htmlFor="identifier-input"
              className="block text-xs font-semibold text-[#0B1930] mb-1.5"
            >
              Email atau Username
            </label>
            <input
              id="identifier-input"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck="false"
              placeholder="nama@email.com atau username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#CBD5E1] focus:border-[#0B1930] focus:ring-2 focus:ring-[#0B1930]/10 outline-none text-[#0B1930] placeholder-[#94A3B8] text-sm transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="password-input"
              className="block text-xs font-semibold text-[#0B1930] mb-1.5"
            >
              Kata Sandi
            </label>
            <div className="relative">
              <input
                id="password-input"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Masukkan kata sandi"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-3.5 pr-11 py-2.5 rounded-lg bg-white border border-[#CBD5E1] focus:border-[#0B1930] focus:ring-2 focus:ring-[#0B1930]/10 outline-none text-[#0B1930] placeholder-[#94A3B8] text-sm transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0B1930] transition-colors cursor-pointer p-1.5 rounded-md"
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 text-xs text-[#475569] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-[#CBD5E1] accent-[#0B1930]"
              />
              <span>Ingat saya di perangkat ini</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-lg bg-[#E89B00] hover:bg-[#D48D00] disabled:opacity-60 text-[#0B1930] font-bold text-sm transition-all active:scale-[0.97] cursor-pointer flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memverifikasi Kredensial...</span>
              </>
            ) : (
              <>
                <span>Masuk ke Ruang Kendali</span>
                <ChevronRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-semibold text-[#475569] hover:text-[#0B1930] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda</span>
          </Link>
          <Link
            href="/schedule"
            className="font-semibold text-[#0B1930] hover:text-[#D97706] transition-colors"
          >
            Urutan Tampil Arena
          </Link>
        </div>
      </div>

      {/* Institutional Security Notice */}
      <div className="mt-5 flex items-center justify-center gap-2 text-xs text-[#64748B] text-center">
        <Lock className="w-3.5 h-3.5 text-[#09540C] shrink-0" />
        <span>Koneksi terenkripsi khusus panitia &amp; operator resmi AGP IV 2027</span>
      </div>
    </motion.div>
  );
}

export default function LoginPage() {
  return (
    <main className="min-h-screen flex flex-col lg:grid lg:grid-cols-12 bg-[#F6F7FA] text-[#0B1930] selection:bg-[#E89B00] selection:text-[#0B1930]">
      {/* Mobile Compact Brand Banner */}
      <header className="lg:hidden bg-[#0B1930] text-white px-5 py-6 border-b border-[#1E3A63] relative overflow-hidden">
        <div className="flex items-center justify-between gap-4 relative z-10">
          <Link href="/" className="flex items-center gap-3">
            <img
              src="/images/agp-iv-2027-logo.png"
              alt="Logo Resmi AGP IV 2027"
              className="h-12 w-auto object-contain"
            />
            <div>
              <div className="text-xs font-semibold text-[#E89B00]">Portal Panitia Resmi</div>
              <div className="text-sm font-bold text-white leading-tight">
                AGP IV 2027 · SMKN 1 Soreang
              </div>
            </div>
          </Link>
        </div>
      </header>

      {/* Desktop Left Championship Brand Panel */}
      <section
        aria-label="Identitas Portal AGP IV 2027"
        className="hidden lg:flex lg:col-span-5 xl:col-span-5 bg-[#0B1930] text-white relative overflow-hidden flex-col justify-between p-10 xl:p-14 border-r border-[#1E3A63]"
      >
        {/* Signature Sweeping Tri-Color Corner Ribbon (Brand Guideline Motif) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 420 260"
          fill="none"
          className="pointer-events-none select-none absolute -top-6 -right-12 w-[360px] h-auto opacity-90"
        >
          <path d="M40 0 C170 40, 290 120, 420 230 L420 185 C300 90, 190 25, 95 0 Z" fill="#09540C" />
          <path d="M95 0 C190 25, 300 90, 420 185 L420 138 C315 62, 220 14, 150 0 Z" fill="#D61A13" />
          <path d="M150 0 C220 14, 315 62, 420 138 L420 98 C335 42, 255 8, 200 0 Z" fill="#E89B00" />
        </svg>

        {/* Oversized Subtle White Maung & Kujang Watermark */}
        <img
          src="/images/agp-iv-2027-mark-white.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute -bottom-14 -right-10 w-[340px] h-auto opacity-[0.06]"
        />

        {/* Top Official Logo */}
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-3 group focus:outline-none">
            <img
              src="/images/agp-iv-2027-logo.png"
              alt="Logo Resmi Aktivitas Gerakan Pramuka IV 2027"
              className="h-16 w-auto object-contain group-hover:opacity-95 transition-opacity"
            />
          </Link>
        </div>

        {/* Center Championship Overview */}
        <div className="relative z-10 space-y-6 my-8">
          <div className="space-y-3">
            <p className="text-xs font-semibold text-[#E89B00]">
              Aktivitas Gerakan Pramuka IV &middot; Jawa Barat
            </p>
            <h1 className="text-3xl xl:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Sistem Rekapitulasi Nilai Resmi AGP IV 2027
            </h1>
            <p className="text-sm text-[#C8D6EA] leading-relaxed max-w-md">
              Ruang kerja terpusat untuk entri matriks 3 juri, verifikasi klasemen 329 piala,
              pengaturan urutan tampil arena, dan pengelolaan barak kontingen.
            </p>
          </div>

          <dl className="pt-6 border-t border-[#1E3A63] space-y-4 text-sm">
            <div className="flex flex-col">
              <dt className="text-xs font-semibold text-[#E89B00]">Jadwal &amp; Lokasi</dt>
              <dd className="text-white font-medium mt-0.5">
                03 &amp; 04 April 2027 &middot; SMK Negeri 1 Soreang
              </dd>
            </div>
            <div className="flex flex-col">
              <dt className="text-xs font-semibold text-[#E89B00]">Alur Rekapitulasi</dt>
              <dd className="text-[#D3DFEE] mt-0.5">
                Matriks 3 Juri Real-Time, Impor Excel &amp; Cetak SK Juara PDF
              </dd>
            </div>
            <div className="flex flex-col">
              <dt className="text-xs font-semibold text-[#E89B00]">Skala Kompetisi</dt>
              <dd className="text-[#D3DFEE] mt-0.5">
                Kuota 70 Basis (SD/MI, SMP/MTs, SMA/SMK/MA) &middot; 329 Piala
              </dd>
            </div>
          </dl>
        </div>

        {/* Bottom Attribution */}
        <div className="relative z-10 pt-5 border-t border-[#1E3A63] flex items-center justify-between gap-4 text-xs text-[#A9BEDB]">
          <span>&copy; 2027 AGP IV SMKN 1 Soreang</span>
          <Link
            href="/live-score"
            className="text-white font-semibold hover:text-[#E89B00] transition-colors inline-flex items-center gap-1"
          >
            <span>Portal Publik</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* Right Light Form Workspace */}
      <section
        aria-label="Formulir Masuk Panitia"
        className="flex-1 lg:col-span-7 xl:col-span-7 flex items-center justify-center px-5 py-10 sm:px-10 lg:px-14"
      >
        <Suspense
          fallback={
            <div className="text-sm font-medium text-[#475569]">Memuat formulir masuk...</div>
          }
        >
          <LoginForm />
        </Suspense>
      </section>
    </main>
  );
}
