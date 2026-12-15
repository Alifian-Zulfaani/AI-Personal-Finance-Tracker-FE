import axios from "axios";
import type { ApiResponse } from "@/types";

const rawApiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/+$/, "");
const API_URL = rawApiUrl.endsWith("/api") ? rawApiUrl : `${rawApiUrl}/api`;

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor - inject JWT token
api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle expired session 401 errors without hijacking login/register
let isRedirecting = false;
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = String(error.config?.url || "");
    const isAuthAttempt =
      requestUrl.includes("/auth/login") || requestUrl.includes("/auth/register");

    if (error.response?.status === 401 && !isAuthAttempt) {
      if (typeof window !== "undefined" && !isRedirecting) {
        const currentPath = window.location.pathname;
        const isOnAuthPage = currentPath === "/login" || currentPath === "/register";

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        if (!isOnAuthPage) {
          isRedirecting = true;
          localStorage.setItem("session_expired", "true");
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

/**
 * Extracts a user-friendly Indonesian error message from Axios/API errors.
 */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiResponse<unknown>>(error)) {
    if (!error.response) {
      return "Tidak dapat terhubung ke server API. Pastikan backend sedang berjalan.";
    }
    const data = error.response.data;
    if (data?.errors && data.errors.length > 0) {
      return data.errors[0].message;
    }
    if (data?.message) {
      return data.message;
    }
  }
  return fallback;
}

export default api;
