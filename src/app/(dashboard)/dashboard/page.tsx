"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { transactionService } from "@/services";
import { getApiErrorMessage } from "@/services/api";
import { TransactionSummary, Transaction } from "@/types";
import {
  formatRupiah,
  getGreeting,
  formatDateShort,
  formatHeaderDate,
} from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { CategoryIcon } from "@/components/transactions/CategoryIcon";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Wallet,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface TooltipPayloadEntry {
  name?: string;
  value?: number;
  color?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [summary, setSummary] = useState<TransactionSummary | null>(null);
  const [recentTx, setRecentTx] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hideBalance, setHideBalance] = useState(false);

  const loadDashboardData = useCallback(async () => {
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
    loadDashboardData();
    const onUpdated = () => loadDashboardData();
    window.addEventListener("transactions:updated", onUpdated);
    return () => window.removeEventListener("transactions:updated", onUpdated);
  }, [loadDashboardData]);

  const categoryEntries = summary
    ? Object.entries(summary.categoryBreakdown).sort((a, b) => b[1] - a[1])
    : [];
  const totalCategoryExpense = categoryEntries.reduce((acc, [, val]) => acc + val, 0);

  const topCategories = categoryEntries.slice(0, 3).map(([name, value]) => ({
    name,
    value,
    percent: totalCategoryExpense > 0 ? Math.round((value / totalCategoryExpense) * 100) : 0,
  }));

  const trendRangeLabel =
    summary && summary.monthlyTrend.length >= 2
      ? `${summary.monthlyTrend[0].month} – ${summary.monthlyTrend[summary.monthlyTrend.length - 1].month}`
      : "";

  const initials = (user?.name || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border rounded-xl px-3 py-2 text-xs shadow-sm">
          <p className="font-bold text-foreground mb-1">{label}</p>
          {payload.map((entry, index) => (
            <p
              key={index}
              className="tabular-nums font-medium"
              style={{ color: entry.color }}
            >
              {entry.name === "income" ? "Pemasukan" : "Pengeluaran"}:{" "}
              {formatRupiah(Number(entry.value ?? 0))}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1.5">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-6 w-48" />
          </div>
          <Skeleton className="h-10 w-10 rounded-full" />
        </div>
        <Skeleton className="h-36 rounded-2xl" />
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
        </div>
        <Skeleton className="h-56 rounded-2xl" />
        <Skeleton className="h-48 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground capitalize">
            {formatHeaderDate()}
          </p>
          <h1 className="text-xl font-extrabold tracking-tight text-foreground mt-0.5">
            {getGreeting()}, {user?.name?.split(" ")[0]}
          </h1>
        </div>
        <Link
          href="/account"
          aria-label="Buka profil akun"
          className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold shrink-0 hover:opacity-90 transition-opacity"
        >
          {initials}
        </Link>
      </header>

      {/* Featured Balance Card */}
      <section className="rounded-2xl bg-primary text-primary-foreground p-5 space-y-4 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-white/80">Total Saldo</span>
          <button
            type="button"
            onClick={() => setHideBalance((prev) => !prev)}
            aria-label={hideBalance ? "Tampilkan saldo" : "Sembunyikan saldo"}
            className="h-7 w-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            {hideBalance ? (
              <EyeOff className="h-3.5 w-3.5 text-white" />
            ) : (
              <Eye className="h-3.5 w-3.5 text-white" />
            )}
          </button>
        </div>

        <p className="text-3xl font-extrabold tracking-tight tabular-nums">
          {hideBalance ? "Rp••••••••" : formatRupiah(summary?.balance || 0)}
        </p>

        <div className="flex items-center justify-between pt-2 border-t border-white/15 text-xs text-white/80">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Wallet className="h-3.5 w-3.5" />
            Dompet Utama
          </span>
          <span>{summary?.transactionCount ?? 0} transaksi bulan ini</span>
        </div>
      </section>

      {/* Income & Expense Tiles */}
      <section className="grid grid-cols-2 gap-3">
        <div className="editorial-card p-3.5 space-y-2">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-full bg-[#EAF4F2] text-[#134E4A] flex items-center justify-center">
              <ArrowDown className="h-3.5 w-3.5" />
            </div>
            <span className="text-xs font-medium text-muted-foreground">
              Pemasukan
            </span>
          </div>
          <p className="text-base font-extrabold tracking-tight text-[#134E4A] tabular-nums truncate">
            {hideBalance ? "Rp••••••" : `+${formatRupiah(summary?.totalIncome || 0)}`}
          </p>
        </div>

        <div className="editorial-card p-3.5 space-y-2">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-full bg-[#FFF1EB] text-[#C2410C] flex items-center justify-center">
              <ArrowUp className="h-3.5 w-3.5" />
            </div>
            <span className="text-xs font-medium text-muted-foreground">
              Pengeluaran
            </span>
          </div>
          <p className="text-base font-extrabold tracking-tight text-[#C2410C] tabular-nums truncate">
            {hideBalance ? "Rp••••••" : `-${formatRupiah(summary?.totalExpense || 0)}`}
          </p>
        </div>
      </section>

      {/* 6-Month Financial Trend */}
      <section className="editorial-card p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-foreground">
              Tren Keuangan 6 Bulan
            </h2>
            {trendRangeLabel && (
              <p className="text-xs text-muted-foreground mt-0.5">{trendRangeLabel}</p>
            )}
          </div>
          <div className="flex items-center gap-3 text-[11px] font-medium text-muted-foreground shrink-0 pt-0.5">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#134E4A]" />
              Masuk
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#C2410C]" />
              Keluar
            </span>
          </div>
        </div>

        <div className="h-36">
          {summary && summary.monthlyTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={summary.monthlyTrend}
                barGap={3}
                margin={{ top: 4, right: 0, left: 0, bottom: 0 }}
              >
                <XAxis
                  dataKey="month"
                  stroke="#5C6260"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: "#F2EFE9", radius: 8 }}
                />
                <Bar
                  dataKey="income"
                  fill="#134E4A"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={14}
                />
                <Bar
                  dataKey="expense"
                  fill="#C2410C"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={14}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
              Belum ada data untuk ditampilkan
            </div>
          )}
        </div>

        {topCategories.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border">
            {topCategories.map((cat) => (
              <span
                key={cat.name}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary text-[11px] font-medium text-foreground"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#C2410C]" />
                {cat.name} {cat.percent}%
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Recent Transactions */}
      <section className="editorial-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-foreground">
            Transaksi Terbaru
          </h2>
          <Link
            href="/transactions"
            className="text-xs font-semibold text-primary hover:underline"
          >
            Lihat Semua
          </Link>
        </div>

        {recentTx.length > 0 ? (
          <div className="divide-y divide-border">
            {recentTx.map((tx) => (
              <div
                key={tx.id}
                className="py-3 first:pt-1 last:pb-0 flex items-center gap-3"
              >
                <CategoryIcon category={tx.category} type={tx.type} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">
                    {tx.description}
                  </p>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">
                    {tx.category} · {formatDateShort(tx.date)}
                  </p>
                </div>
                <p
                  className={`text-sm font-bold tabular-nums shrink-0 ${
                    tx.type === "INCOME" ? "text-[#134E4A]" : "text-[#C2410C]"
                  }`}
                >
                  {tx.type === "INCOME" ? "+" : "-"}
                  {formatRupiah(tx.amount)}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-6 text-center text-xs text-muted-foreground">
            Belum ada transaksi. Ketuk tombol + di bawah untuk mulai mencatat.
          </div>
        )}
      </section>
    </div>
  );
}
