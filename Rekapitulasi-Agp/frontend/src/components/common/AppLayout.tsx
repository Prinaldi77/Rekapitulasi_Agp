'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useReducedMotion } from 'framer-motion';
import { LayoutDashboard, User, LogOut } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { getClientAuthUser, resolveUserProfile, type AuthClientUser } from '@/lib/authClient';
import {
  PUBLIC_LINKS,
  ROLE_NAV_LINKS,
  getBreadcrumbs,
  normalizeRoleKey,
  type NotificationItem,
  type UserProfileSummary,
} from './navConfig';
import { PublicArenaShell } from './PublicArenaShell';
import { AdminShell } from './AdminShell';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();

  const [user, setUser] = useState<AuthClientUser | null>(null);
  const [profile, setProfile] = useState<UserProfileSummary | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const notificationRef = useRef<HTMLDivElement>(null);

  const isLoginPage = pathname === '/login';
  const isAdminRoute = Boolean(pathname?.startsWith('/admin'));

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const frameId = requestAnimationFrame(() => {
      setIsSidebarCollapsed(localStorage.getItem('agp_sidebar_collapsed') === 'true');
    });
    return () => cancelAnimationFrame(frameId);
  }, []);

  useEffect(() => {
    const syncAuthProfile = async (currentUser: AuthClientUser | null) => {
      setUser(currentUser);
      if (currentUser) {
        const resolved = await resolveUserProfile(currentUser);
        setProfile(resolved);
      } else {
        setProfile(null);
      }
    };

    getClientAuthUser()
      .then(syncAuthProfile)
      .catch((err) => console.warn('AppLayout auth check notice:', err));

    const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      try {
        await syncAuthProfile(session?.user ?? null);
      } catch (err) {
        console.warn('AppLayout onAuthStateChange notice:', err);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const pushNotif = (title: string, message: string) => {
      setNotifications((prev) => [
        { id: String(Date.now()), title, message, time: 'Baru saja', unread: true },
        ...prev.slice(0, 9),
      ]);
    };

    const channel = supabase
      .channel('agp_realtime_notifications')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'schedules' }, (payload) => {
        if (payload.new?.status === 'NOW PERFORMING') {
          pushNotif(
            'Urutan Tampil Realtime',
            'Tim peserta baru saja dipanggil dan tampil di Arena Lapangan Utama!'
          );
        }
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'scores' }, () => {
        if (user) {
          pushNotif(
            'Nilai Juri Masuk',
            'Rekap nilai baru dari Dewan Juri telah terisi ke sistem rekapitulasi.'
          );
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'baracks' }, () => {
        pushNotif('Update Ruang Transit', 'Alokasi barak peserta diperbarui oleh Panitia Logistik.');
      })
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

  if (!isAdminRoute) {
    return (
      <PublicArenaShell pathname={pathname} user={user} profile={profile}>
        {children}
      </PublicArenaShell>
    );
  }

  const effectiveRole = normalizeRoleKey(profile);
  const currentLinks =
    effectiveRole === 'PUBLIC' ? PUBLIC_LINKS : ROLE_NAV_LINKS[effectiveRole];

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

  return (
    <AdminShell
      pathname={pathname}
      user={user}
      profile={profile}
      isReviewer={effectiveRole === 'REVIEWER'}
      isSidebarCollapsed={isSidebarCollapsed}
      toggleSidebar={toggleSidebar}
      isDrawerOpen={isDrawerOpen}
      setIsDrawerOpen={setIsDrawerOpen}
      currentLinks={currentLinks}
      breadcrumbs={getBreadcrumbs(pathname)}
      globalSearch={globalSearch}
      setGlobalSearch={setGlobalSearch}
      notifications={notifications}
      unreadCount={notifications.filter((n) => n.unread).length}
      isNotificationsOpen={isNotificationsOpen}
      setIsNotificationsOpen={setIsNotificationsOpen}
      markAllNotificationsAsRead={() =>
        setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
      }
      notificationRef={notificationRef}
      profileDropdownItems={[
        { label: profile?.full_name || 'User Profile', onClick: () => {}, icon: <User className="w-4 h-4" /> },
        { label: 'Portal Admin', onClick: () => router.push('/admin'), icon: <LayoutDashboard className="w-4 h-4" /> },
        { label: 'Logout Portal', onClick: handleLogout, icon: <LogOut className="w-4 h-4" />, danger: true },
      ]}
      shouldReduceMotion={shouldReduceMotion}
    >
      {children}
    </AdminShell>
  );
}
