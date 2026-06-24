import { create } from 'zustand';

import type { AuthUser } from '@/types/auth';

const ACCESS_TOKEN_KEY = 'accessToken';

interface AuthState {
  accessToken: string | null;
  user: AuthUser | null;
  setSession: (accessToken: string, user: AuthUser) => void;
  clearSession: () => void;
}

function setAccessTokenCookie(token: string) {
  document.cookie = `${ACCESS_TOKEN_KEY}=${token}; path=/; SameSite=Lax`;
}

function clearAccessTokenCookie() {
  document.cookie = `${ACCESS_TOKEN_KEY}=; path=/; max-age=0`;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  setSession: (accessToken, user) => {
    setAccessTokenCookie(accessToken);
    set({ accessToken, user });
  },
  clearSession: () => {
    clearAccessTokenCookie();
    set({ accessToken: null, user: null });
  },
}));
