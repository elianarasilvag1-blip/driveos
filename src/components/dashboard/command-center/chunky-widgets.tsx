import { KPI_STATS } from "./mock-data";
import { cn } from "@/lib/utils";

/** Card de progresso estilo Uber (pontos / meta) — canto superior direito */
export function ChunkyApprovalProgress({ className }: { className?: string }) {
  const value = KPI_STATS.approvalRate.value;
  const target = KPI_STATS.approvalRate.target;
  const remaining = Math.max(0, target - value);

  return (
    <div
      className={cn(
        "w-[148px] rounded-[24px] bg-black px-4 py-3.5 shadow-lg ring-1 ring-white/5",
        className,
      )}
    >
      <p className="text-2xl font-black leading-none tracking-tight text-[var(--ds-electric-green)]">
        {value}
        <span className="text-sm font-bold">%</span>
      </p>
      <p className="mt-1 text-[10px] font-semibold text-white/50">taxa de aprovação</p>
      <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[var(--ds-charcoal)]">
        <div
          className="h-full rounded-full bg-[var(--ds-electric-green)] transition-all"
          style={{ width: `${Math.min(100, value)}%` }}
        />
      </div>
      <p className="mt-1.5 text-[9px] font-medium leading-tight text-white/40">
        meta {target}% · faltam {remaining.toFixed(0)} p.p.
      </p>
    </div>
  );
}

/** Pill de status operacional */
export function ChunkySafetyPill({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-full bg-black px-4 py-3 ring-1 ring-white/5",
        className,
      )}
    >
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wide text-white/45">Operação</p>
        <p className="text-sm font-bold text-white">Frota e aulas OK</p>
      </div>
      <span className="flex items-center gap-1.5 rounded-full bg-[var(--ds-electric-green)]/15 px-2.5 py-1 text-[10px] font-bold text-[var(--ds-electric-green)]">
        <span className="h-2 w-2 rounded-full bg-[var(--ds-electric-green)]" />
        Ativo
      </span>
    </div>
  );
}
