import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { ROUTES } from "@/routes";
import { user } from "@/entities";
import { ApiError } from "./errors";
import { RefreshResponse } from "@/entities/user/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

function getErrorMessage(error: AxiosError<{ message?: string | string[] }>) {
  const message = error.response?.data?.message;
  return Array.isArray(message)
    ? message.join(", ")
    : (message ?? error.message);
}

export const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

const refreshClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

let refreshPromise: Promise<string> | null = null;

apiClient.interceptors.request.use((config) => {
  const token = user.store.get().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response.data,
  async (error: AxiosError<{ message?: string | string[] }>) => {
    const config = error.config as RetryConfig | undefined;

    if (
      error.response?.status !== 401 ||
      !config ||
      config._retry ||
      config.url?.includes("/auth/")
    ) {
      throw new ApiError(error.response?.status ?? 500, getErrorMessage(error));
    }

    config._retry = true;

    try {
      refreshPromise ??= user.api
        .refreshToken()
        .then((data) => {
          user.store.setAccessToken(data.accessToken);
          return data.accessToken;
        })
        .finally(() => {
          refreshPromise = null;
        });

      const accessToken = await refreshPromise;
      config.headers.Authorization = `Bearer ${accessToken}`;
      return apiClient(config);
    } catch {
      user.store.clearSession();
      if (typeof window !== "undefined") window.location.href = ROUTES.login;
      throw new ApiError(401, "Session expired");
    }
  },
);
