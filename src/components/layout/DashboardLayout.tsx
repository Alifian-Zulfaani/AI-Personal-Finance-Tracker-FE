"use client";

import { BottomNav } from "./BottomNav";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Wallet } from "lucide-react";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="app-shell flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-primary flex items-center justify-center animate-pulse">
            <Wallet className="h-5 w-5 text-primary-foreground" />
          </div>
          <p className="text-sm font-medium text-muted-foreground">Memuat FinTracker...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="app-shell flex flex-col">
      <main className="flex-1 px-4 pt-5 pb-24">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
