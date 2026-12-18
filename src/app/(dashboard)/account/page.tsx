"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Mail,
  Calendar,
  ReceiptText,
  Sparkles,
  LogOut,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";

export default function AccountPage() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleConfirmLogout = () => {
    setShowLogoutConfirm(false);
    toast("Berhasil keluar dari akun.", "info");
    logout();
  };

  const initials = (user?.name || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div className="space-y-5">
      {/* Header */}
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
          Akun
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Profil dan preferensi akun FinTracker Anda
        </p>
      </header>

      {/* Profile Card */}
      <section className="editorial-card p-5 flex items-center gap-4">
        <div className="h-14 w-14 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg shrink-0">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-bold text-foreground truncate">
            {user?.name || "Pengguna"}
          </h2>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
            <Mail className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{user?.email}</span>
          </div>
          {user?.createdAt && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              <span>Bergabung {formatDate(user.createdAt)}</span>
            </div>
          )}
        </div>
      </section>

      {/* Quick Links */}
      <section className="editorial-card divide-y divide-border overflow-hidden">
        <Link
          href="/transactions"
          className="flex items-center justify-between px-4 py-3.5 hover:bg-secondary/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-[#EAF4F2] text-primary flex items-center justify-center">
              <ReceiptText className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold">Riwayat Transaksi</p>
              <p className="text-xs text-muted-foreground">
                Lihat, cari, dan kelola seluruh transaksi
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </Link>

        <Link
          href="/chat"
          className="flex items-center justify-between px-4 py-3.5 hover:bg-secondary/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-[#FFF1EB] text-[#C2410C] flex items-center justify-center">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold">Asisten FinAI</p>
              <p className="text-xs text-muted-foreground">
                Konsultasi keuangan berbasis data Anda
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </Link>
      </section>

      {/* Security Note */}
      <section className="editorial-card p-4 flex items-start gap-3">
        <div className="h-9 w-9 rounded-xl bg-[#EAF4F2] text-primary flex items-center justify-center shrink-0">
          <ShieldCheck className="h-4 w-4" />
        </div>
        <div>
          <p className="text-sm font-semibold">Keamanan Sesi</p>
          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
            Sesi Anda diamankan dengan token JWT terverifikasi. Gunakan tombol keluar di bawah jika memakai perangkat bersama.
          </p>
        </div>
      </section>

      {/* Logout Button */}
      <Button
        variant="outline"
        onClick={() => setShowLogoutConfirm(true)}
        id="logout-button"
        className="w-full border-[#C2410C]/30 text-[#C2410C] hover:bg-[#FFF1EB] hover:text-[#C2410C]"
        size="lg"
      >
        <LogOut className="h-4 w-4 mr-2" />
        Keluar dari Akun
      </Button>

      {/* Logout Confirmation Dialog */}
      <Dialog open={showLogoutConfirm} onOpenChange={setShowLogoutConfirm} centered>
        <DialogContent
          onClose={() => setShowLogoutConfirm(false)}
          className="max-w-[360px] rounded-2xl text-center"
        >
          <div className="mx-auto mb-3 h-12 w-12 rounded-2xl bg-[#FFF1EB] text-[#C2410C] flex items-center justify-center">
            <LogOut className="h-5 w-5" />
          </div>
          <DialogHeader className="mb-2 items-center">
            <DialogTitle>Keluar dari Akun?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Anda akan keluar dari sesi{" "}
            <span className="font-semibold text-foreground">
              {user?.email || "akun ini"}
            </span>
            . Anda perlu masuk kembali untuk mengakses data keuangan.
          </p>
          <div className="flex gap-3 mt-6">
            <Button
              variant="outline"
              onClick={() => setShowLogoutConfirm(false)}
              className="flex-1"
            >
              Batal
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmLogout}
              className="flex-1"
            >
              Ya, Keluar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
