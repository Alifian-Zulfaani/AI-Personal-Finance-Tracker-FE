"use client";

import { useEffect, useState } from "react";
import { aiService, transactionService } from "@/services";
import { getApiErrorMessage } from "@/services/api";
import { Transaction, TransactionFormData } from "@/types";
import { formatDateInput } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { Sparkles } from "lucide-react";

export const DEFAULT_CATEGORIES = [
  "Makanan & Minuman",
  "Transportasi",
  "Belanja",
  "Tagihan & Utilitas",
  "Hiburan",
  "Kesehatan",
  "Pendidikan",
  "Investasi",
  "Gaji",
  "Freelance",
  "Hadiah",
  "Lainnya",
];

interface TransactionFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingTx?: Transaction | null;
  categories?: string[];
  onSaved?: () => void;
}

export function TransactionFormModal({
  open,
  onOpenChange,
  editingTx = null,
  categories,
  onSaved,
}: TransactionFormModalProps) {
  const [availableCategories, setAvailableCategories] = useState<string[]>(
    categories && categories.length > 0 ? categories : DEFAULT_CATEGORIES
  );
  const [formData, setFormData] = useState<TransactionFormData>({
    type: "EXPENSE",
    category: "",
    amount: 0,
    description: "",
    date: formatDateInput(new Date()),
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCategorizing, setIsCategorizing] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (categories && categories.length > 0) {
      setAvailableCategories(categories);
    }
  }, [categories]);

  useEffect(() => {
    if (!open) return;

    if (!categories || categories.length === 0) {
      transactionService
        .getCategories()
        .then((res) => {
          if (res.data.data?.categories) {
            setAvailableCategories(res.data.data.categories);
          }
        })
        .catch(() => {});
    }

    if (editingTx) {
      setFormData({
        type: editingTx.type,
        category: editingTx.category,
        amount: editingTx.amount,
        description: editingTx.description,
        date: formatDateInput(editingTx.date),
      });
    } else {
      setFormData({
        type: "EXPENSE",
        category: "",
        amount: 0,
        description: "",
        date: formatDateInput(new Date()),
      });
    }
  }, [open, editingTx, categories]);

  const handleAutoCategorize = async () => {
    if (!formData.description.trim()) {
      toast("Masukkan deskripsi terlebih dahulu.", "error");
      return;
    }
    setIsCategorizing(true);
    try {
      const res = await aiService.categorize(formData.description);
      if (res.data.data) {
        setFormData((prev) => ({ ...prev, category: res.data.data!.category }));
        toast(`Kategori: ${res.data.data.category}`, "success");
      }
    } catch (error: unknown) {
      toast(getApiErrorMessage(error, "Gagal mengkategorikan otomatis."), "error");
    } finally {
      setIsCategorizing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.category) {
      toast("Pilih kategori terlebih dahulu.", "error");
      return;
    }
    if (!formData.amount || formData.amount <= 0) {
      toast("Jumlah transaksi harus lebih dari 0.", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingTx) {
        await transactionService.update(editingTx.id, formData);
        toast("Transaksi berhasil diperbarui!", "success");
      } else {
        await transactionService.create(formData);
        toast("Transaksi berhasil ditambahkan!", "success");
      }
      onOpenChange(false);
      window.dispatchEvent(new Event("transactions:updated"));
      onSaved?.();
    } catch (error: unknown) {
      toast(getApiErrorMessage(error, "Gagal menyimpan transaksi."), "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)}>
        <DialogHeader>
          <DialogTitle>
            {editingTx ? "Edit Transaksi" : "Catat Transaksi"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type Switcher */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-secondary">
            <button
              type="button"
              onClick={() => setFormData((p) => ({ ...p, type: "EXPENSE" }))}
              className={`py-2 rounded-lg text-sm font-semibold transition-all ${
                formData.type === "EXPENSE"
                  ? "bg-card text-[#C2410C] border border-[#C2410C]/25 shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => setFormData((p) => ({ ...p, type: "INCOME" }))}
              className={`py-2 rounded-lg text-sm font-semibold transition-all ${
                formData.type === "INCOME"
                  ? "bg-card text-[#134E4A] border border-[#134E4A]/25 shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Pemasukan
            </button>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="tx-description">Deskripsi</Label>
            <Input
              id="tx-description"
              placeholder="Contoh: Makan siang di warteg"
              value={formData.description}
              onChange={(e) =>
                setFormData((p) => ({ ...p, description: e.target.value }))
              }
              required
            />
          </div>

          {/* Category with AI auto-categorize */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="tx-category">Kategori</Label>
              <button
                type="button"
                onClick={handleAutoCategorize}
                disabled={isCategorizing}
                className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {isCategorizing ? "Memproses..." : "Auto AI"}
              </button>
            </div>
            <Select
              id="tx-category"
              value={formData.category}
              onChange={(e) =>
                setFormData((p) => ({ ...p, category: e.target.value }))
              }
              options={availableCategories.map((c) => ({ value: c, label: c }))}
              placeholder="Pilih kategori"
            />
          </div>

          {/* Amount */}
          <div className="space-y-1.5">
            <Label htmlFor="tx-amount">Jumlah (Rp)</Label>
            <Input
              id="tx-amount"
              type="text"
              inputMode="numeric"
              placeholder="0"
              className="tabular-nums font-semibold"
              value={formData.amount ? formData.amount.toLocaleString("id-ID") : ""}
              onChange={(e) => {
                const rawValue = e.target.value.replace(/[^0-9]/g, "");
                setFormData((p) => ({
                  ...p,
                  amount: rawValue ? parseFloat(rawValue) : 0,
                }));
              }}
              required
            />
          </div>

          {/* Date */}
          <div className="space-y-1.5">
            <Label htmlFor="tx-date">Tanggal</Label>
            <Input
              id="tx-date"
              type="date"
              value={formData.date}
              onChange={(e) =>
                setFormData((p) => ({ ...p, date: e.target.value }))
              }
              className="block w-full"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Batal
            </Button>
            <Button type="submit" isLoading={isSubmitting} className="flex-1">
              {editingTx ? "Simpan" : "Tambah"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
