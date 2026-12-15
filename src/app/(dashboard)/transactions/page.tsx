"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { transactionService } from "@/services";
import { getApiErrorMessage } from "@/services/api";
import { Transaction } from "@/types";
import {
  formatRupiah,
  formatTime,
  formatGroupDateLabel,
  formatDateShort,
} from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { CategoryIcon } from "@/components/transactions/CategoryIcon";
import {
  TransactionFormModal,
  DEFAULT_CATEGORIES,
} from "@/components/transactions/TransactionFormModal";
import {
  Search,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
} from "lucide-react";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [filterType, setFilterType] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Form & Action sheets
  const [showForm, setShowForm] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  const { toast } = useToast();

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
      const params: {
        page: number;
        limit: number;
        sortBy: string;
        sortOrder: string;
        type?: string;
        category?: string;
        search?: string;
      } = { page, limit: 15, sortBy: "date", sortOrder: "desc" };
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

  const openCreateForm = () => {
    setEditingTx(null);
    setShowForm(true);
  };

  const openEditForm = (tx: Transaction) => {
    setSelectedTx(null);
    setEditingTx(tx);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await transactionService.delete(id);
      toast("Transaksi berhasil dihapus!", "success");
      setShowDeleteConfirm(null);
      setSelectedTx(null);
      loadTransactions();
    } catch (error: unknown) {
      toast(getApiErrorMessage(error, "Gagal menghapus transaksi."), "error");
    }
  };

  const clearFilters = () => {
    setFilterType("");
    setFilterCategory("");
    setSearchQuery("");
    setDebouncedSearch("");
    setShowCategoryPicker(false);
    setPage(1);
  };

  const isAllActive = !filterType && !filterCategory;

  return (
    <div className="space-y-4">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Transaksi
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {total} transaksi tercatat
          </p>
        </div>
        <Button
          size="sm"
          onClick={openCreateForm}
          id="add-transaction-btn"
          className="rounded-xl"
        >
          <Plus className="h-4 w-4 mr-1" /> Tambah
        </Button>
      </header>

      {/* Search & 4-Chip Filter Row */}
      <section className="space-y-2.5">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari transaksi..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            className="pl-10 pr-9"
            id="search-transactions"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setDebouncedSearch("");
                setPage(1);
              }}
              aria-label="Hapus pencarian"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* 4 Single-Row Chips */}
        <div className="grid grid-cols-4 gap-1.5">
          <button
            type="button"
            onClick={clearFilters}
            className={`px-2 py-2 rounded-full text-xs font-semibold transition-colors truncate ${
              isAllActive
                ? "bg-primary text-primary-foreground"
                : "bg-card border border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            Semua
          </button>
          <button
            type="button"
            onClick={() => {
              setFilterType((prev) => (prev === "INCOME" ? "" : "INCOME"));
              setPage(1);
            }}
            className={`px-2 py-2 rounded-full text-xs font-semibold transition-colors truncate ${
              filterType === "INCOME"
                ? "bg-primary text-primary-foreground"
                : "bg-card border border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            Pemasukan
          </button>
          <button
            type="button"
            onClick={() => {
              setFilterType((prev) => (prev === "EXPENSE" ? "" : "EXPENSE"));
              setPage(1);
            }}
            className={`px-2 py-2 rounded-full text-xs font-semibold transition-colors truncate ${
              filterType === "EXPENSE"
                ? "bg-[#C2410C] text-white"
                : "bg-card border border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            Pengeluaran
          </button>
          <button
            type="button"
            onClick={() => setShowCategoryPicker((prev) => !prev)}
            className={`px-2 py-2 rounded-full text-xs font-semibold transition-colors inline-flex items-center justify-center gap-0.5 truncate ${
              filterCategory
                ? "bg-primary text-primary-foreground"
                : "bg-card border border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            <span className="truncate">{filterCategory || "Kategori"}</span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0" />
          </button>
        </div>

        {/* Expandable Category Picker */}
        {showCategoryPicker && (
          <div className="editorial-card p-3 flex items-center gap-2">
            <Select
              value={filterCategory}
              onChange={(e) => {
                setFilterCategory(e.target.value);
                setPage(1);
              }}
              options={categories.map((c) => ({ value: c, label: c }))}
              placeholder="Pilih kategori..."
              className="h-10 flex-1"
            />
            {filterCategory && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setFilterCategory("");
                  setPage(1);
                }}
              >
                Reset
              </Button>
            )}
          </div>
        )}
      </section>

      {/* Grouped Transactions */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-16 rounded-2xl" />
          ))}
        </div>
      ) : groupedTransactions.length > 0 ? (
        <div className="space-y-4">
          {groupedTransactions.map((group) => (
            <section key={group.label} className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-[11px] font-bold tracking-[0.06em] text-muted-foreground">
                  {group.label}
                </h2>
                <span className="text-[11px] text-muted-foreground">
                  {group.items.length} transaksi
                </span>
              </div>

              <div className="editorial-card divide-y divide-border overflow-hidden">
                {group.items.map((tx) => (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => setSelectedTx(tx)}
                    className="w-full text-left px-4 py-3.5 flex items-center gap-3 hover:bg-secondary/40 active:bg-secondary/60 transition-colors"
                  >
                    <CategoryIcon category={tx.category} type={tx.type} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {tx.description}
                      </p>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">
                        {tx.category}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p
                        className={`text-sm font-bold tabular-nums ${
                          tx.type === "INCOME"
                            ? "text-[#134E4A]"
                            : "text-[#C2410C]"
                        }`}
                      >
                        {tx.type === "INCOME" ? "+" : "-"}
                        {formatRupiah(tx.amount)}
                      </p>
                      <p className="text-[11px] text-muted-foreground tabular-nums mt-0.5">
                        {formatTime(tx.date)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          ))}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronLeft className="h-4 w-4 mr-1" /> Sebelumnya
              </Button>
              <span className="text-xs font-medium text-muted-foreground">
                Hal {page} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Berikutnya <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="editorial-card p-8 text-center space-y-3">
          <p className="text-sm text-muted-foreground">
            {filterType || filterCategory || debouncedSearch
              ? "Tidak ada transaksi yang cocok dengan filter."
              : "Belum ada transaksi yang tercatat."}
          </p>
          {filterType || filterCategory || debouncedSearch ? (
            <Button variant="outline" size="sm" onClick={clearFilters}>
              Reset Filter
            </Button>
          ) : (
            <Button variant="outline" size="sm" onClick={openCreateForm}>
              <Plus className="h-4 w-4 mr-1" /> Tambah Transaksi Pertama
            </Button>
          )}
        </div>
      )}

      {/* Row Action Bottom Sheet */}
      <Dialog open={!!selectedTx} onOpenChange={() => setSelectedTx(null)}>
        <DialogContent onClose={() => setSelectedTx(null)}>
          {selectedTx && (
            <div className="space-y-4">
              <DialogHeader>
                <DialogTitle>Detail Transaksi</DialogTitle>
              </DialogHeader>

              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-secondary/60">
                <CategoryIcon
                  category={selectedTx.category}
                  type={selectedTx.type}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-foreground">
                    {selectedTx.description}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {selectedTx.category} · {formatDateShort(selectedTx.date)} ·{" "}
                    {formatTime(selectedTx.date)}
                  </p>
                </div>
                <p
                  className={`text-sm font-bold tabular-nums ${
                    selectedTx.type === "INCOME"
                      ? "text-[#134E4A]"
                      : "text-[#C2410C]"
                  }`}
                >
                  {selectedTx.type === "INCOME" ? "+" : "-"}
                  {formatRupiah(selectedTx.amount)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  onClick={() => openEditForm(selectedTx)}
                >
                  <Pencil className="h-4 w-4 mr-2" /> Edit
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    const id = selectedTx.id;
                    setSelectedTx(null);
                    setShowDeleteConfirm(id);
                  }}
                >
                  <Trash2 className="h-4 w-4 mr-2" /> Hapus
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create/Edit Modal */}
      <TransactionFormModal
        open={showForm}
        onOpenChange={setShowForm}
        editingTx={editingTx}
        categories={categories}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!showDeleteConfirm}
        onOpenChange={() => setShowDeleteConfirm(null)}
      >
        <DialogContent
          onClose={() => setShowDeleteConfirm(null)}
          className="max-w-sm"
        >
          <DialogHeader>
            <DialogTitle>Hapus Transaksi?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Transaksi yang dihapus tidak dapat dikembalikan.
          </p>
          <div className="flex gap-3 mt-4">
            <Button
              variant="outline"
              onClick={() => setShowDeleteConfirm(null)}
              className="flex-1"
            >
              Batal
            </Button>
            <Button
              variant="destructive"
              onClick={() =>
                showDeleteConfirm && handleDelete(showDeleteConfirm)
              }
              className="flex-1"
            >
              Hapus
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
