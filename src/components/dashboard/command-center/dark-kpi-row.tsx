import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { KPI_STATS } from "./mock-data";

const ITEMS = [
  {
    label: "Próximo Exame",
    value: "18",
    suffix: "jun",
    sub: "8 alunos",
  },
  {
    label: "Instrutores",
    value: "8",
    suffix: "ativos",
    suffixAccent: true,
  },
  {
    label: "Receita Mensal",
    value: "R$ 78.590",
    wide: true,
  },
  {
    label: "Taxa Aprovação",
    value: `${KPI_STATS.approvalRate.value}%`,
    badge: true,
  },
] as const;

type DarkKpiRowProps = {
  className?: string;
  /** Compacto para o header (canto superior direito) */
  variant?: "default" | "header";
};

export function DarkKpiRow({ className, variant = "default" }: DarkKpiRowProps) {
  const compact = variant === "header";

  return (
    <div
      className={cn(
        compact
          ? "flex gap-2 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-2.5"
          : "grid gap-4 sm:grid-cols-2 xl:grid-cols-4",
        className,
      )}
      role="region"
      aria-label="Indicadores operacionais"
    >
      {ITEMS.map((item) => (
        <div
          key={item.label}
          className={cn(
            "relative shrink-0 rounded-2xl border border-[var(--ds-charcoal)] bg-[var(--ds-charcoal-deep)]",
            compact ? "min-w-[7.25rem] px-3 py-2.5 sm:min-w-[8.5rem] sm:px-3.5 sm:py-3" : "p-4",
          )}
        >
          <p className={cn("text-white/50", compact ? "text-[10px]" : "text-xs")}>{item.label}</p>
          <div className="mt-0.5 flex items-end gap-0.5">
            <span
              className={cn(
                "font-bold text-white",
                compact
                  ? "wide" in item && item.wide
                    ? "text-base sm:text-lg"
                    : "text-xl sm:text-2xl"
                  : "wide" in item && item.wide
                    ? "text-2xl"
                    : "text-3xl",
              )}
            >
              {item.value}
            </span>
            {"suffix" in item && item.suffix && (
              <sup
                className={cn(
                  "mb-2",
                  compact ? "text-[9px]" : "text-xs",
                  "suffixAccent" in item && item.suffixAccent
                    ? "text-[var(--ds-electric-green)]"
                    : "text-white/50",
                )}
              >
                {item.suffix}
              </sup>
            )}
          </div>
          {"sub" in item && item.sub && (
            <p className={cn("text-white/50", compact ? "text-[10px]" : "text-sm")}>{item.sub}</p>
          )}
          {"badge" in item && item.badge && (
            <div
              className={cn(
                "absolute flex items-center justify-center rounded-full bg-[var(--ds-electric-green)]",
                compact ? "right-2 top-2 h-5 w-5" : "right-4 top-4 h-6 w-6",
              )}
            >
              <Check className={cn("text-black", compact ? "h-2.5 w-2.5" : "h-3 w-3")} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
