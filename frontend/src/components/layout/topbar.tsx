'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

export function Topbar() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const onLogout = async () => {
    await logout();
    router.replace('/login');
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5">
      <div>
        <p className="text-xs text-slate-500">Welcome back</p>
        <h2 className="text-sm font-semibold text-slate-900">
          {user?.firstName ?? user?.email ?? 'Team Member'}
        </h2>
      </div>
      <button
        onClick={onLogout}
        className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100"
      >
        Logout
      </button>
    </header>
  );
}
