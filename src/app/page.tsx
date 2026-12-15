"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Wallet,
  ArrowRight,
  ArrowDown,
  ArrowUp,
  Zap,
  BarChart3,
  Sparkles,
  PiggyBank,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: Zap,
      title: "Pencatatan Cepat",
      desc: "Simpan transaksi harian dalam hitungan detik dengan kategorisasi otomatis AI.",
      iconBg: "bg-[#EAF4F2] text-[#134E4A]",
    },
    {
      icon: BarChart3,
      title: "Ringkasan Bulanan",
      desc: "Lihat pos pengeluaran terbesar agar arus kas tetap terkendali setiap bulan.",
      iconBg: "bg-[#FFF1EB] text-[#C2410C]",
    },
    {
      icon: Sparkles,
      title: "Asisten FinAI",
      desc: "Tanya kondisi keuanganmu dan dapatkan saran hemat berbahasa Indonesia.",
      iconBg: "bg-[#EAF4F2] text-[#0F766E]",
    },
  ];

  return (
    <div className="app-shell flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-background/95 backdrop-blur-md border-b border-border px-5 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-primary flex items-center justify-center">
            <Wallet className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-bold text-base tracking-tight">FinTracker</span>
        </div>
        <Link href={isAuthenticated ? "/dashboard" : "/login"}>
          <Button variant="ghost" size="sm" className="text-primary font-semibold px-3">
            {isAuthenticated ? "Dashboard" : "Masuk"}
          </Button>
        </Link>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-5 pt-6 pb-36 space-y-7">
        {/* Hero */}
        <section className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent border border-primary/15 text-primary text-xs font-semibold">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            <span>Keuangan Pribadi Indonesia</span>
          </div>

          <h1 className="text-[32px] leading-[1.15] font-extrabold tracking-tight text-foreground">
            Kelola Uangmu Lebih Tenang
          </h1>

          <p className="text-[15px] leading-relaxed text-muted-foreground">
            Catat pemasukan dan pengeluaran harian dalam hitungan detik. Pantau
            arus kas bulanan tanpa ribet, langsung dari genggamanmu.
          </p>
        </section>

        {/* Tactile Preview Card */}
        <section className="editorial-card p-4 space-y-3.5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Total Saldo Aktif
              </p>
              <p className="text-2xl font-extrabold tracking-tight tabular-nums mt-0.5">
                Rp12.450.000
              </p>
            </div>
            <div className="h-10 w-10 rounded-full bg-accent flex items-center justify-center text-primary">
              <PiggyBank className="h-5 w-5" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl bg-[#EAF4F2] px-3 py-2.5 flex items-center gap-2.5">
              <div className="h-7 w-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                <ArrowDown className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-muted-foreground">
                  Pemasukan
                </p>
                <p className="text-xs font-bold text-primary tabular-nums truncate">
                  Rp15.200.000
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#FFF1EB] px-3 py-2.5 flex items-center gap-2.5">
              <div className="h-7 w-7 rounded-full bg-[#C2410C] text-white flex items-center justify-center shrink-0">
                <ArrowUp className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-muted-foreground">
                  Pengeluaran
                </p>
                <p className="text-xs font-bold text-[#C2410C] tabular-nums truncate">
                  Rp2.750.000
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Rows */}
        <section className="space-y-3">
          <p className="text-[11px] font-bold tracking-[0.08em] uppercase text-muted-foreground">
            Dirancang Untuk Kebiasaan Baik
          </p>
          <div className="space-y-2.5">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="editorial-card p-3.5 flex items-start gap-3.5"
              >
                <div
                  className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${feature.iconBg}`}
                >
                  <feature.icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-foreground">
                    {feature.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-muted-foreground mt-0.5">
                    {feature.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="pt-2 text-center text-xs text-muted-foreground">
          © 2026 FinTracker Indonesia
        </footer>
      </main>

      {/* Sticky Bottom CTA Dock */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 z-30 w-full max-w-[460px] bg-card/95 backdrop-blur-md border-t border-border px-5 py-3.5 space-y-2">
        <Link href={isAuthenticated ? "/dashboard" : "/register"} className="block">
          <Button size="lg" className="w-full">
            {isAuthenticated ? "Buka Dashboard" : "Mulai Gratis"}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
        {!isAuthenticated && (
          <Link
            href="/login"
            className="block text-center text-xs font-semibold text-foreground hover:text-primary py-1"
          >
            Sudah Punya Akun? Masuk
          </Link>
        )}
      </div>
    </div>
  );
}
