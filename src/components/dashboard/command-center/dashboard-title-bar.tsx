import { Menu } from "lucide-react";
import { KPI_STATS } from "./mock-data";
import { useSidebar } from "@/components/ui/sidebar";
import { FloatingStatusWidget } from "./floating-status-widget";

const TOP_STATS = [
  {
    label: "Alunos ativos",
    value: KPI_STATS.totalStudents.value.toLocaleString("pt-BR"),
  },
  {
    label: "Receita mensal",
    value: "R$ 78.590",
  },
  {
    label: "Aulas hoje",
    value: String(KPI_STATS.lessonsToday.value),
  },
] as const;

export function DashboardTitleBar() {
  const { setOpenMobile } = useSidebar();

  return (
    <div className="relative">
      <FloatingStatusWidget className="absolute right-0 top-0 z-20 hidden sm:block" />

      <div className="flex flex-col gap-6 pr-0 sm:pr-[12.5rem]">
        <div className="flex items-start gap-4">
          <button
            type="button"
            onClick={() => setOpenMobile(true)}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--ds-white)] text-black md:hidden"
            aria-label="Abrir menu"
          >
            <Menu className="h-5 w-5" strokeWidth={2.5} />
          </button>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--ds-electric-green)]">
              Centro de comando
            </p>
            <h1 className="chunky-display mt-1 max-w-xl text-3xl text-[var(--ds-white)] sm:text-[2.75rem] sm:leading-[1.05]">
              Gestão de Alunos
            </h1>
            <span className="mt-3 inline-flex rounded-full bg-black px-3 py-1 text-xs font-bold text-[var(--ds-white)]">
              {KPI_STATS.lessonsToday.value} aulas hoje
            </span>
          </div>
        </div>

        <FloatingStatusWidget className="sm:hidden" />

        <div className="flex flex-wrap items-end gap-8 sm:gap-12 lg:gap-14">
          {TOP_STATS.map((s) => (
            <div key={s.label}>
              <p className="chunky-label">{s.label}</p>
              <p className="chunky-display mt-2 text-4xl text-[var(--ds-white)] sm:text-5xl">{s.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
