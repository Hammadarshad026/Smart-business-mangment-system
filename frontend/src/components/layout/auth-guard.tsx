'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { jwtDecode } from 'jwt-decode';
import { useAuth } from '@/hooks/useAuth';
import { ROLE_HOME_MAP } from '@/lib/constants';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isHydrated, user, accessToken, refresh, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const validateSession = async () => {
      if (!isHydrated) {
        return;
      }

      if (!isAuthenticated) {
        router.replace('/login');
        return;
      }

      if (accessToken) {
        const decoded = jwtDecode<{ exp?: number }>(accessToken);
        const nowInSeconds = Date.now() / 1000;
        const isExpired = Boolean(decoded.exp && decoded.exp <= nowInSeconds);

        if (isExpired) {
          const refreshed = await refresh();
          if (!refreshed) {
            await logout();
            router.replace('/login');
            return;
          }
        }
      }

      if ((pathname === '/login' || pathname === '/register') && user) {
        router.replace(ROLE_HOME_MAP[user.role]);
      }
    };

    void validateSession();
  }, [accessToken, isAuthenticated, isHydrated, logout, pathname, refresh, router, user]);

  if (!isHydrated || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="animate-pulse text-sm text-slate-500">Loading your workspace...</p>
      </div>
    );
  }

  return <>{children}</>;
}
