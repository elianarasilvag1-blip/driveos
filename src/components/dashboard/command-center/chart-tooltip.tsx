import type { TooltipProps } from "recharts";
import { cn } from "@/lib/utils";

type PayloadItem = {
  name?: string;
  value?: number;
  color?: string;
  dataKey?: string;
};

export function DashboardChartTooltip({
  active,
  payload,
  label,
  light,
}: TooltipProps<number, string> & { light?: boolean }) {
  if (!active || !payload?.length) return null;

  const rows = payload as PayloadItem[];

  return (
    <div
      className={
        light
          ? "min-w-[180px] rounded-xl border border-neutral-200 bg-white px-3 py-2.5 shadow-lg"
          : "min-w-[180px] rounded-xl border border-[#3a3a3a] bg-[var(--ds-charcoal-deep)] px-3 py-2.5 shadow-xl"
      }
    >
      <p
        className={cn(
          "mb-2 text-xs font-semibold",
          light ? "text-neutral-900" : "text-white",
        )}
      >
        {label}
      </p>
      <ul className="space-y-1.5">
        {rows.map((entry) => {
          const key = entry.dataKey ?? entry.name ?? "";
          const formatted =
            key === "taxaAprovacao"
              ? `${Number(entry.value).toFixed(1)}%`
              : key === "tempoMedio"
                ? `${entry.value} dias`
                : String(entry.value ?? "—");

          return (
            <li key={key} className="flex items-center justify-between gap-4 text-xs">
              <span className={cn("flex items-center gap-2", light ? "text-neutral-500" : "text-white/60")}>
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: entry.color ?? "var(--ds-electric-green)" }}
                />
                {entry.name}
              </span>
              <span
                className={cn(
                  "font-semibold tabular-nums",
                  light ? "text-neutral-900" : "text-white",
                )}
              >
                {formatted}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
