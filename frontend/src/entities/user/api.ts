import { apiClient } from "@/lib/api/client";
import type {
  AuthResponse,
  RegisterPayload,
  LoginPayload,
  User,
} from "@/entities/user/types";

const register = async (payload: RegisterPayload) => {
  return apiClient.post<AuthResponse, AuthResponse>("/auth/register", payload);
};

const login = async (payload: LoginPayload) => {
  return apiClient.post<AuthResponse, AuthResponse>("/auth/login", payload);
};

const refreshToken = async () => {
  return apiClient.post<AuthResponse, AuthResponse>("/auth/refresh");
};

const logout = async () => {
  return apiClient.post<void, void>("/auth/logout");
};

const currentUser = async () => {
  return apiClient.get<User, User>("/user/currentUser");
};

const searchByEmail = async (email: string) => {
  return apiClient.get<User[], User[]>("/user/search", {
    params: { email },
  });
};

const getById = async (id: string) => {
  return apiClient.get<User, User>(`/user/${id}`);
};

export default {
  register,
  login,
  refreshToken,
  logout,
  currentUser,
  searchByEmail,
  getById,
};
