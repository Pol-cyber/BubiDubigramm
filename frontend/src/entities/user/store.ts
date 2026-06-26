import { create } from "zustand";

import { getQueryClient } from "@/lib/query-client";
import { ROUTES } from "@/routes";

import type { User } from "./types";
import api from "./api";

const ACCESS_TOKEN_KEY = "accessToken";

interface UserAuthState {
  accessToken: string | null;
  user: User | null;
}

function readAccessTokenFromCookie(): string | null {
  if (typeof document === "undefined") {
    return null;
  }

  const match = document.cookie.match(
    new RegExp(`(?:^|; )${ACCESS_TOKEN_KEY}=([^;]*)`),
  );

  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

function setAccessTokenCookie(token: string) {
  document.cookie = `${ACCESS_TOKEN_KEY}=${encodeURIComponent(token)}; path=/; SameSite=Lax`;
}

function clearAccessTokenCookie() {
  document.cookie = `${ACCESS_TOKEN_KEY}=; path=/; max-age=0`;
}

const useStore = create<UserAuthState>(() => ({
  accessToken: null,
  user: null,
}));

const get = useStore.getState;
const set = (value: Partial<UserAuthState>) =>
  useStore.setState((state) => ({ ...state, ...value }));

const methods = {
  hydrateFromCookie: () => {
    const token = readAccessTokenFromCookie();

    if (token && !get().accessToken) {
      set({ accessToken: token });
    }

    return !!get().accessToken;
  },

  getAccessToken: () => {
    const { accessToken } = get();

    if (accessToken) {
      return accessToken;
    }

    const token = readAccessTokenFromCookie();

    if (token) {
      set({ accessToken: token });
      return token;
    }

    return null;
  },

  setUser: (user: User) => {
    set({ user });
  },

  setAccessToken: (accessToken: string) => {
    set({ accessToken });
    setAccessTokenCookie(accessToken);
  },

  clearSession: () => {
    clearAccessTokenCookie();
    getQueryClient().clear();
    set({ accessToken: null, user: null });
    void api.logout();
    window.location.href = ROUTES.login;
  },
};

export default {
  useStore,
  ...methods,
  get,
  set,
};
