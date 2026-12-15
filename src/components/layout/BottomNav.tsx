"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  ReceiptText,
  Plus,
  Sparkles,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { TransactionFormModal } from "@/components/transactions/TransactionFormModal";

export function BottomNav() {
  const pathname = usePathname();
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const navItems = [
    { href: "/dashboard", label: "Beranda", icon: Home },
    { href: "/transactions", label: "Transaksi", icon: ReceiptText },
    { href: "/chat", label: "FinAI", icon: Sparkles },
    { href: "/account", label: "Akun", icon: User },
  ];

  const leftItems = navItems.slice(0, 2);
  const rightItems = navItems.slice(2, 4);

  return (
    <>
      <nav
        aria-label="Navigasi Utama"
        className="fixed bottom-0 left-1/2 -translate-x-1/2 z-40 w-full max-w-[460px] bg-card/95 backdrop-blur-md border-t border-border px-2 pt-2 pb-[max(0.65rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 items-end">
          {leftItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-medium transition-colors",
                  isActive ? "text-primary font-semibold" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <item.icon className={cn("h-5 w-5", isActive && "stroke-[2.25]")} />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {/* Raised Center Quick Add Button */}
          <div className="flex flex-col items-center justify-center">
            <button
              type="button"
              onClick={() => setQuickAddOpen(true)}
              aria-label="Catat transaksi baru"
              id="bottom-nav-add-btn"
              className="-mt-6 h-12 w-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md ring-4 ring-background hover:bg-[#0F3F3C] active:scale-95 transition-all"
            >
              <Plus className="h-6 w-6" />
            </button>
          </div>

          {rightItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-medium transition-colors",
                  isActive ? "text-primary font-semibold" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <item.icon className={cn("h-5 w-5", isActive && "stroke-[2.25]")} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <TransactionFormModal open={quickAddOpen} onOpenChange={setQuickAddOpen} />
    </>
  );
}
