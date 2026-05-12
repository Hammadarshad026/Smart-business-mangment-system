'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { api } from '@/lib/api';
import { AuthUser } from '@/types';

type LoginInput = {
  email: string;
  password: string;
};

type RegisterInput = LoginInput & {
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'EMPLOYEE' | 'MANAGER';
};

type AuthState = {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  isHydrated: boolean;
  setHydrated: (value: boolean) => void;
  login: (payload: LoginInput) => Promise<void>;
  register: (payload: RegisterInput) => Promise<void>;
  refresh: () => Promise<boolean>;
  logout: () => Promise<void>;
  clear: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isHydrated: false,
      setHydrated: (value) => set({ isHydrated: value }),
      login: async (payload) => {
        const { data } = await api.post('/auth/login', payload);
        set({
          user: data.user,
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
        });
      },
      register: async (payload) => {
        const { data } = await api.post('/auth/register', payload);
        set({
          user: data.user,
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
        });
      },
      refresh: async () => {
        const refreshToken = get().refreshToken;

        if (!refreshToken) {
          return false;
        }

        try {
          const { data } = await api.post('/auth/refresh', { refreshToken });
          set({
            accessToken: data.accessToken,
            refreshToken: data.refreshToken,
            user: data.user,
          });
          return true;
        } catch {
          return false;
        }
      },
      logout: async () => {
        if (get().accessToken) {
          await api.post('/auth/logout');
        }

        set({ user: null, accessToken: null, refreshToken: null });
      },
      clear: () => set({ user: null, accessToken: null, refreshToken: null }),
    }),
    {
      name: 'smartbiz-auth',
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => state?.setHydrated(true),
    },
  ),
);
