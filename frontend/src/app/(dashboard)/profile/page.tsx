'use client';

import { useAuth } from '@/hooks/useAuth';

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-lg font-semibold text-slate-900">My Profile</h1>
      <div className="mt-4 space-y-3 text-sm text-slate-700">
        <p>
          <span className="font-medium">Email:</span> {user?.email}
        </p>
        <p>
          <span className="font-medium">Role:</span> {user?.role}
        </p>
        <p>
          <span className="font-medium">User ID:</span> {user?.userId}
        </p>
      </div>
    </div>
  );
}
