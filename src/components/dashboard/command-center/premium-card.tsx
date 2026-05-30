import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type PremiumCardProps = {
  children: ReactNode;
  className?: string;
  padding?: "sm" | "md" | "lg";
  tone?: "light" | "white" | "dark";
};

export function PremiumCard({
  children,
  className,
  padding = "md",
  tone = "light",
}: PremiumCardProps) {
  return (
    <div
      className={cn(
        tone === "light" && "chunky-card-light",
        tone === "white" && "rounded-[28px] border border-neutral-200/60 bg-white shadow-sm",
        tone === "dark" && "chunky-card-dark",
        padding === "sm" && "p-4 sm:p-5",
        padding === "md" && "p-5 sm:p-6",
        padding === "lg" && "p-6 sm:p-7",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function PremiumCardHeader({
  title,
  subtitle,
  action,
  dark,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  dark?: boolean;
}) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        <h3
          className={cn(
            "chunky-display text-lg sm:text-xl",
            dark ? "text-white" : "text-neutral-900",
          )}
        >
          {title}
        </h3>
        {subtitle && (
          <p className={cn("mt-1 text-xs font-semibold", dark ? "text-white/45" : "text-neutral-500")}>
            {subtitle}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
