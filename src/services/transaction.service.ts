import api from "./api";
import {
  ApiResponse,
  Transaction,
  TransactionFormData,
  TransactionListResponse,
  TransactionSummary,
} from "@/types";

export interface TransactionQueryParams {
  page?: number;
  limit?: number;
  type?: string;
  category?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: string;
  tzOffset?: number;
}

export const transactionService = {
  getAll: (params?: TransactionQueryParams) =>
    api.get<ApiResponse<TransactionListResponse>>("/transactions", { params }),

  getById: (id: string) =>
    api.get<ApiResponse<{ transaction: Transaction }>>(`/transactions/${id}`),

  create: (data: TransactionFormData) =>
    api.post<ApiResponse<{ transaction: Transaction }>>("/transactions", data),

  update: (id: string, data: TransactionFormData) =>
    api.put<ApiResponse<{ transaction: Transaction }>>(`/transactions/${id}`, data),

  delete: (id: string) =>
    api.delete<ApiResponse<void>>(`/transactions/${id}`),

  getSummary: (params?: { month?: number; year?: number }) =>
    api.get<ApiResponse<TransactionSummary>>("/transactions/summary", { params }),

  getCategories: () =>
    api.get<ApiResponse<{ categories: string[] }>>("/transactions/categories"),
};
