import { Check } from "lucide-react";
import { KPI_STATS } from "./mock-data";
import { PremiumCard } from "./premium-card";

const ITEMS = [
  { label: "Próximo exame", value: "18", suffix: "jun", sub: "8 alunos agendados" },
  { label: "Instrutores", value: "8", suffix: "ativos", accent: true },
  { label: "Receita mensal", value: "R$ 78.590", wide: true },
  { label: "Taxa aprovação", value: `${KPI_STATS.approvalRate.value}%`, badge: true },
];

export function PremiumKpiGrid() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {ITEMS.map((item) => (
        <PremiumCard key={item.label} padding="sm" className="relative">
          <p className="text-xs text-neutral-500">{item.label}</p>
          <div className="mt-1 flex items-end gap-1">
            <span
              className={
                item.wide ? "text-xl font-bold text-neutral-900" : "text-3xl font-bold text-neutral-900"
              }
            >
              {item.value}
            </span>
            {item.suffix && (
              <span
                className={
                  item.accent
                    ? "mb-2 text-xs font-medium text-[var(--ds-electric-green)]"
                    : "mb-2 text-xs text-neutral-400"
                }
              >
                {item.suffix}
              </span>
            )}
          </div>
          {item.sub && <p className="text-xs text-neutral-500">{item.sub}</p>}
          {item.badge && (
            <div className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--ds-electric-green)]">
              <Check className="h-3 w-3 text-black" />
            </div>
          )}
        </PremiumCard>
      ))}
    </div>
  );
}
