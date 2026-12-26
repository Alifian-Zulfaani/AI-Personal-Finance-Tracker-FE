"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { authService, getApiErrorMessage } from "@/services";
import { formatDate } from "@/lib/utils";
import { compressAvatarImage } from "@/lib/image";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/ui/UserAvatar";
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
  Camera,
  Loader2,
  Trash2,
  ImagePlus,
} from "lucide-react";

export default function AccountPage() {
  const { user, updateUser, logout } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showAvatarOptions, setShowAvatarOptions] = useState(false);
  const [isUpdatingAvatar, setIsUpdatingAvatar] = useState(false);

  const handleConfirmLogout = () => {
    setShowLogoutConfirm(false);
    toast("Berhasil keluar dari akun.", "info");
    logout();
  };

  const openFilePicker = () => {
    setShowAvatarOptions(false);
    fileInputRef.current?.click();
  };

  const handleAvatarClick = () => {
    if (isUpdatingAvatar) return;
    if (user?.avatarUrl) {
      setShowAvatarOptions(true);
    } else {
      openFilePicker();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setIsUpdatingAvatar(true);
    try {
      const compressedDataUrl = await compressAvatarImage(file);
      const res = await authService.updateProfile({ avatarUrl: compressedDataUrl });
      if (res.data.data?.user) {
        updateUser(res.data.data.user);
      }
      toast("Foto profil berhasil diperbarui!", "success");
    } catch (error: unknown) {
      const fallback =
        error instanceof Error && error.message
          ? error.message
          : "Gagal mengunggah foto profil.";
      toast(getApiErrorMessage(error, fallback), "error");
    } finally {
      setIsUpdatingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setShowAvatarOptions(false);
    setIsUpdatingAvatar(true);
    try {
      const res = await authService.updateProfile({ avatarUrl: null });
      if (res.data.data?.user) {
        updateUser(res.data.data.user);
      }
      toast("Foto profil berhasil dihapus.", "success");
    } catch (error: unknown) {
      toast(getApiErrorMessage(error, "Gagal menghapus foto profil."), "error");
    } finally {
      setIsUpdatingAvatar(false);
    }
  };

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
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={handleAvatarClick}
            disabled={isUpdatingAvatar}
            aria-label="Ubah foto profil"
            className="relative group block rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-70"
          >
            <UserAvatar user={user} size="lg" rounded="2xl" />
            <span className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-card border border-border shadow-sm flex items-center justify-center text-primary group-hover:bg-secondary transition-colors">
              {isUpdatingAvatar ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Camera className="h-3.5 w-3.5" />
              )}
            </span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
            id="avatar-file-input"
          />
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
          <button
            type="button"
            onClick={handleAvatarClick}
            disabled={isUpdatingAvatar}
            className="mt-2 text-xs font-semibold text-primary hover:underline disabled:opacity-50"
          >
            {isUpdatingAvatar
              ? "Mengunggah foto..."
              : user?.avatarUrl
                ? "Ubah foto profil"
                : "Upload foto profil"}
          </button>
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

      {/* Avatar Action Sheet (when photo already exists) */}
      <Dialog open={showAvatarOptions} onOpenChange={setShowAvatarOptions} centered>
        <DialogContent
          onClose={() => setShowAvatarOptions(false)}
          className="max-w-[340px] rounded-2xl"
        >
          <DialogHeader>
            <DialogTitle>Foto Profil</DialogTitle>
          </DialogHeader>
          <div className="space-y-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={openFilePicker}
              className="w-full justify-start"
            >
              <ImagePlus className="h-4 w-4 mr-2.5 text-primary" />
              Pilih Foto Baru
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleRemoveAvatar}
              className="w-full justify-start border-[#C2410C]/30 text-[#C2410C] hover:bg-[#FFF1EB] hover:text-[#C2410C]"
            >
              <Trash2 className="h-4 w-4 mr-2.5" />
              Hapus Foto Profil
            </Button>
          </div>
        </DialogContent>
      </Dialog>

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
