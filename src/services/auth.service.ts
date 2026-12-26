import api from "./api";
import { ApiResponse, AuthResponse } from "@/types";

export const authService = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post<ApiResponse<AuthResponse>>("/auth/register", data),

  login: (data: { email: string; password: string }) =>
    api.post<ApiResponse<AuthResponse>>("/auth/login", data),

  getProfile: () =>
    api.get<ApiResponse<{ user: AuthResponse["user"] }>>("/auth/profile"),

  updateProfile: (data: { name?: string; avatarUrl?: string | null }) =>
    api.patch<ApiResponse<{ user: AuthResponse["user"] }>>("/auth/profile", data),
};
