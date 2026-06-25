import { create } from "zustand";

import type { AuthUser } from "./types";
import api from "./api";

const ACCESS_TOKEN_KEY = "accessToken";

interface UserAuthState {
  accessToken: string | null;
  user?: AuthUser | null;
}

function setAccessTokenCookie(token: string) {
  document.cookie = `${ACCESS_TOKEN_KEY}=${token}; path=/; SameSite=Lax`;
}

function clearAccessTokenCookie() {
  document.cookie = `${ACCESS_TOKEN_KEY}=; path=/; max-age=0`;
}

const useStore = create<UserAuthState>(() => ({
  accessToken: null,
  user: null,
}));

const get = useStore.getState;
const set = (value: UserAuthState) =>
  useStore.setState((state) => ({ ...state, ...value }));

const methods = {
  setSession: (accessToken: string, user: AuthUser) => {
    set({ accessToken, user });
    setAccessTokenCookie(accessToken);
  },
  setAccessToken: (accessToken: string) => {
    set({ accessToken });
    setAccessTokenCookie(accessToken);
  },
  clearSession: () => {
    set({ accessToken: null, user: null });
    clearAccessTokenCookie();
    api.logout();
    window.location.reload();
  },
};

export default {
  useStore,
  ...methods,
  get,
  set,
};
