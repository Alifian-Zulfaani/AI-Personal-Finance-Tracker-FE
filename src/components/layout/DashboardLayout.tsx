"use client";

import { BottomNav } from "./BottomNav";
import { useAuth } from "@/context/AuthContext";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { cn } from "@/lib/utils";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const isChatPage = pathname === "/chat";

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="app-shell flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <BrandLogo size="lg" showWordmark={false} className="animate-pulse" />
          <p className="text-sm font-medium text-muted-foreground">Memuat FinTracker...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div
      className={cn(
        "app-shell flex flex-col",
        isChatPage && "h-[100dvh] min-h-0 overflow-hidden"
      )}
    >
      <main
        className={cn(
          "flex-1 px-4",
          isChatPage
            ? "min-h-0 flex flex-col pt-3 pb-[calc(4.65rem+env(safe-area-inset-bottom))]"
            : "pt-4 pb-[calc(5.25rem+env(safe-area-inset-bottom))]"
        )}
      >
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
