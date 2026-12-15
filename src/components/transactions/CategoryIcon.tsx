import {
  Utensils,
  Car,
  ShoppingBag,
  Zap,
  Film,
  HeartPulse,
  GraduationCap,
  TrendingUp,
  Briefcase,
  Laptop,
  Gift,
  Home,
  HeartHandshake,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface CategoryIconProps {
  category: string;
  type: "INCOME" | "EXPENSE";
  className?: string;
}

const CATEGORY_ICON_MAP: Record<string, typeof Wallet> = {
  "Makanan & Minuman": Utensils,
  Transportasi: Car,
  Belanja: ShoppingBag,
  "Tagihan & Utilitas": Zap,
  Hiburan: Film,
  Kesehatan: HeartPulse,
  Pendidikan: GraduationCap,
  Investasi: TrendingUp,
  Gaji: Briefcase,
  Freelance: Laptop,
  Hadiah: Gift,
  Bonus: Gift,
  "Tempat Tinggal": Home,
  "Sedekah/Donasi": HeartHandshake,
};

export function CategoryIcon({ category, type, className }: CategoryIconProps) {
  const Icon = CATEGORY_ICON_MAP[category] || Wallet;
  const isIncome = type === "INCOME";

  return (
    <div
      className={cn(
        "h-10 w-10 rounded-xl flex items-center justify-center shrink-0",
        isIncome
          ? "bg-[#EAF4F2] text-[#134E4A]"
          : "bg-[#FFF1EB] text-[#C2410C]",
        className
      )}
    >
      <Icon className="h-[18px] w-[18px]" />
    </div>
  );
}
