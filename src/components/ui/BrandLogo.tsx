import { cn } from "@/lib/utils";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { box: "h-7 w-7", px: 28, text: "text-[15px]" },
  md: { box: "h-8 w-8", px: 32, text: "text-base" },
  lg: { box: "h-11 w-11", px: 44, text: "text-lg" },
};

export function BrandLogo({
  size = "md",
  showWordmark = true,
  className,
}: BrandLogoProps) {
  const styles = SIZE_MAP[size];

  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        width={styles.px}
        height={styles.px}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={cn(styles.box, "shrink-0")}
      >
        <rect x="2" y="2" width="60" height="60" rx="16" fill="#134E4A" />
        {/* Architectural Ledger 'F' */}
        <rect x="17" y="16" width="7.5" height="32" rx="3.75" fill="#FAF8F5" />
        <rect x="17" y="16" width="29" height="7.5" rx="3.75" fill="#FAF8F5" />
        <rect x="17" y="28.5" width="18" height="7.5" rx="3.75" fill="#FAF8F5" />
        {/* Terracotta Balance Bar */}
        <rect x="38.5" y="33" width="7.5" height="15" rx="3.75" fill="#EA580C" />
      </svg>

      {showWordmark && (
        <span
          className={cn(
            "font-extrabold tracking-tight text-foreground leading-none",
            styles.text
          )}
        >
          Fin<span className="text-primary">Tracker</span>
        </span>
      )}
    </div>
  );
}
