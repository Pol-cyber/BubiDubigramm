import { apiClient } from "@/lib/api/client";
import type {
  AuthResponse,
  RegisterPayload,
  LoginPayload,
  RefreshResponse,
} from "@/entities/user/types";

const register = async (payload: RegisterPayload) => {
  return apiClient.post<AuthResponse, AuthResponse>("/auth/register", payload);
};

const login = async (payload: LoginPayload) => {
  return apiClient.post<AuthResponse, AuthResponse>("/auth/login", payload);
};

const refreshToken = async () => {
  return apiClient.post<RefreshResponse, RefreshResponse>("/auth/refresh");
};

const logout = async () => {
  return apiClient.post<void, void>("/auth/logout");
};

export default {
  register,
  login,
  refreshToken,
  logout,
};
