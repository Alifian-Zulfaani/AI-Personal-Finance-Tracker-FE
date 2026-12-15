"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { transactionService, getApiErrorMessage, type TransactionQueryParams } from "@/services";
import { Transaction } from "@/types";
import { formatGroupDateLabel } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { DEFAULT_CATEGORIES } from "@/components/transactions/TransactionFormModal";

export function useTransactions() {
  const { toast } = useToast();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [filterType, setFilterType] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadCategories = useCallback(async () => {
    try {
      const res = await transactionService.getCategories();
      if (res.data.data?.categories) {
        setCategories(res.data.data.categories);
      }
    } catch {
      // Fallback to defaults
    }
  }, []);

  const loadTransactions = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: TransactionQueryParams = {
        page,
        limit: 15,
        sortBy: "date",
        sortOrder: "desc",
      };
      if (filterType) params.type = filterType;
      if (filterCategory) params.category = filterCategory;
      if (debouncedSearch) params.search = debouncedSearch;

      const res = await transactionService.getAll(params);
      if (res.data.data) {
        setTransactions(res.data.data.transactions);
        setTotalPages(res.data.data.pagination.totalPages);
        setTotal(res.data.data.pagination.total);
      }
    } catch (error: unknown) {
      toast(getApiErrorMessage(error, "Gagal memuat data transaksi."), "error");
    } finally {
      setIsLoading(false);
    }
  }, [page, filterType, filterCategory, debouncedSearch, toast]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    loadTransactions();
    const onUpdated = () => {
      loadTransactions();
      loadCategories();
    };
    window.addEventListener("transactions:updated", onUpdated);
    return () => window.removeEventListener("transactions:updated", onUpdated);
  }, [loadTransactions, loadCategories]);

  const groupedTransactions = useMemo(() => {
    const groups: { label: string; items: Transaction[] }[] = [];
    for (const tx of transactions) {
      const label = formatGroupDateLabel(tx.date);
      const existing = groups.find((g) => g.label === label);
      if (existing) {
        existing.items.push(tx);
      } else {
        groups.push({ label, items: [tx] });
      }
    }
    return groups;
  }, [transactions]);

  const deleteTransaction = useCallback(
    async (id: string) => {
      try {
        await transactionService.delete(id);
        toast("Transaksi berhasil dihapus!", "success");
        await loadTransactions();
        return true;
      } catch (error: unknown) {
        toast(getApiErrorMessage(error, "Gagal menghapus transaksi."), "error");
        return false;
      }
    },
    [loadTransactions, toast]
  );

  const clearFilters = useCallback(() => {
    setFilterType("");
    setFilterCategory("");
    setSearchQuery("");
    setDebouncedSearch("");
    setPage(1);
  }, []);

  return {
    transactions,
    groupedTransactions,
    categories,
    isLoading,
    page,
    setPage,
    totalPages,
    total,
    filterType,
    setFilterType,
    filterCategory,
    setFilterCategory,
    searchQuery,
    setSearchQuery,
    debouncedSearch,
    setDebouncedSearch,
    deleteTransaction,
    clearFilters,
    hasActiveFilters: Boolean(filterType || filterCategory || debouncedSearch),
  };
}
