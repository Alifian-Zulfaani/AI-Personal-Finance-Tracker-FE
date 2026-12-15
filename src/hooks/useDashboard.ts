"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { transactionService, getApiErrorMessage } from "@/services";
import { Transaction, TransactionSummary } from "@/types";
import { useToast } from "@/components/ui/toast";

export function useDashboard() {
  const { toast } = useToast();
  const [summary, setSummary] = useState<TransactionSummary | null>(null);
  const [recentTx, setRecentTx] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const reload = useCallback(async () => {
    try {
      const [summaryRes, txRes] = await Promise.all([
        transactionService.getSummary(),
        transactionService.getAll({ limit: 5, sortBy: "date", sortOrder: "desc" }),
      ]);

      if (summaryRes.data.data) setSummary(summaryRes.data.data);
      if (txRes.data.data) setRecentTx(txRes.data.data.transactions);
    } catch (error: unknown) {
      toast(getApiErrorMessage(error, "Gagal memuat data dashboard."), "error");
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    reload();
    const onUpdated = () => reload();
    window.addEventListener("transactions:updated", onUpdated);
    return () => window.removeEventListener("transactions:updated", onUpdated);
  }, [reload]);

  const topCategories = useMemo(() => {
    if (!summary) return [];
    const entries = Object.entries(summary.categoryBreakdown).sort((a, b) => b[1] - a[1]);
    const totalExpense = entries.reduce((acc, [, val]) => acc + val, 0);
    return entries.slice(0, 3).map(([name, value]) => ({
      name,
      value,
      percent: totalExpense > 0 ? Math.round((value / totalExpense) * 100) : 0,
    }));
  }, [summary]);

  const trendRangeLabel = useMemo(() => {
    if (!summary || summary.monthlyTrend.length < 2) return "";
    return `${summary.monthlyTrend[0].month} – ${summary.monthlyTrend[summary.monthlyTrend.length - 1].month}`;
  }, [summary]);

  return {
    summary,
    recentTx,
    isLoading,
    topCategories,
    trendRangeLabel,
    reload,
  };
}
