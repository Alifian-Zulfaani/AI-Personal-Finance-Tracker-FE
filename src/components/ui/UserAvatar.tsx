"use client";

import { User } from "@/types";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  user?: Pick<User, "name" | "avatarUrl"> | null;
  size?: "sm" | "md" | "lg";
  rounded?: "full" | "2xl";
  className?: string;
}

const SIZE_STYLES = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-xs",
  lg: "h-16 w-16 text-lg",
};

export function UserAvatar({
  user,
  size = "md",
  rounded = "full",
  className,
}: UserAvatarProps) {
  const initials = (user?.name || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const radiusClass = rounded === "full" ? "rounded-full" : "rounded-2xl";

  if (user?.avatarUrl) {
    return (
      <div
        className={cn(
          "overflow-hidden bg-secondary border border-border shrink-0",
          SIZE_STYLES[size],
          radiusClass,
          className
        )}
      >
        {/* Data URL avatars cannot use next/image optimization */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={user.avatarUrl}
          alt={user.name || "Foto profil"}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "bg-primary text-primary-foreground flex items-center justify-center font-bold shrink-0",
        SIZE_STYLES[size],
        radiusClass,
        className
      )}
    >
      {initials}
    </div>
  );
}
