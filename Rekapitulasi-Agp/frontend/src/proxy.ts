import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Next.js Server Middleware enforcing security & role-based access control policies
 * for the AGP Competition System Single Domain Architecture.
 */
export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  // Fetch current session/user securely via Supabase Auth
  let user: any = null;
  try {
    const { data } = await supabase.auth.getUser();
    user = data?.user ?? null;
  } catch (err) {
    console.warn('Middleware Supabase auth error (graceful fallback):', err);
  }

  const url = request.nextUrl.clone();
  const pathname = url.pathname;

  // Policy 1 (Unauthenticated Admin Access):
  if (pathname.startsWith('/admin')) {
    if (!user) {
      url.pathname = '/login';
      url.searchParams.set('redirectTo', pathname);
      return NextResponse.redirect(url);
    }

    // Policy 2: Enforce Role Permission Matrix
    const metaRole = String(user.user_metadata?.role || '').toUpperCase();
    const email = (user.email || '').toLowerCase();
    const username = String(user.user_metadata?.username || '').toLowerCase();

    let effectiveRole: 'SUPER_ADMIN' | 'ADMIN' | 'OPERATOR_REKAP' | 'REVIEWER' = 'OPERATOR_REKAP';
    if (metaRole === 'REVIEWER' || username.startsWith('reviewer') || email.startsWith('reviewer@')) {
      effectiveRole = 'REVIEWER';
    } else if (
      metaRole === 'SUPER_ADMIN' ||
      metaRole === 'GRAND_MASTER' ||
      email.includes('grandmaster') ||
      email.includes('superadmin')
    ) {
      effectiveRole = 'SUPER_ADMIN';
    } else if (metaRole === 'ADMIN' || email.includes('admin')) {
      effectiveRole = 'ADMIN';
    }

    // A. Reviewer (Read-Only): boleh meninjau halaman inspeksi & audit, diblokir dari rute ubah/konfigurasi destruktif
    if (effectiveRole === 'REVIEWER') {
      const isBlockedForReviewer =
        pathname.startsWith('/admin/score-entry') ||
        pathname.startsWith('/admin/backup') ||
        pathname.startsWith('/admin/restore') ||
        pathname.startsWith('/admin/settings') ||
        pathname.startsWith('/admin/operators');

      if (isBlockedForReviewer) {
        url.pathname = '/admin';
        return NextResponse.redirect(url);
      }
    }

    // B. Super Admin Routes (restricted from Admin and Operator Rekap; Reviewer hanya inspeksi read-only untuk users/roles/audit-logs)
    const isSuperAdminOnlyRoute =
      pathname.startsWith('/admin/users') ||
      pathname.startsWith('/admin/roles') ||
      pathname.startsWith('/admin/audit-logs') ||
      pathname.startsWith('/admin/backup') ||
      pathname.startsWith('/admin/restore') ||
      pathname.startsWith('/admin/settings');

    if (isSuperAdminOnlyRoute && effectiveRole !== 'SUPER_ADMIN' && effectiveRole !== 'REVIEWER') {
      url.pathname = '/admin';
      return NextResponse.redirect(url);
    }

    // C. Allowed routes for Operator Rekap (cannot access barack, schedule, categories, operators, etc.)
    const isAllowedForOperatorRekap =
      pathname === '/admin' ||
      pathname.startsWith('/admin/score-entry') ||
      pathname.startsWith('/admin/leaderboard') ||
      pathname.startsWith('/admin/profile');

    if (effectiveRole === 'OPERATOR_REKAP' && !isAllowedForOperatorRekap) {
      url.pathname = '/admin';
      return NextResponse.redirect(url);
    }
  }

  // Policy 3 (Already Authenticated Login Access):
  if (pathname === '/login' && user) {
    url.pathname = '/admin';
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: ['/admin/:path*', '/login'],
};
