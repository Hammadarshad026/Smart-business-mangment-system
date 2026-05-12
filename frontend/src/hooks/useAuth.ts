'use client';

import { useAuthStore } from '@/store/auth.store';

export const useAuth = () => {
  const {
    user,
    accessToken,
    refreshToken,
    isHydrated,
    login,
    register,
    logout,
    refresh,
  } = useAuthStore();

  return {
    user,
    accessToken,
    refreshToken,
    isHydrated,
    isAuthenticated: Boolean(accessToken && user),
    login,
    register,
    logout,
    refresh,
  };
};
