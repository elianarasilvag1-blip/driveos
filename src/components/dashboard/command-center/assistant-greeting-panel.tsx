import { Link } from "@tanstack/react-router";
import { Plus, Mic, ArrowUp } from "lucide-react";
import { KPI_STATS } from "./mock-data";

type AssistantGreetingPanelProps = {
  userName: string;
};

export function AssistantGreetingPanel({ userName }: AssistantGreetingPanelProps) {
  const firstName = userName.trim().split(/\s+/)[0] ?? userName;

  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--ds-mid-gray)]">
        Painel do dia
      </p>
      <h2 className="chunky-display mt-1 text-2xl text-black sm:text-3xl">Bom dia, {firstName}</h2>
      <p className="mt-1 text-sm font-semibold text-[var(--ds-mid-gray)]">
        {KPI_STATS.lessonsToday.value} aulas · assistente DriveOS
      </p>

      <div className="mt-5 flex items-center gap-2 rounded-full bg-neutral-100 p-2 ring-1 ring-black/5">
        <button
          type="button"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white"
          aria-label="Anexos"
        >
          <Plus className="h-5 w-5 text-neutral-600" strokeWidth={2.5} />
        </button>
        <input
          type="text"
          readOnly
          placeholder="Pergunte qualquer coisa..."
          className="min-w-0 flex-1 bg-transparent text-sm font-bold text-black outline-none placeholder:font-medium placeholder:text-neutral-400"
        />
        <button
          type="button"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white"
          aria-label="Microfone"
        >
          <Mic className="h-5 w-5 text-neutral-600" strokeWidth={2.5} />
        </button>
        <Link
          to="/connectai"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--ds-electric-green)]"
          aria-label="DriveOS IA"
        >
          <ArrowUp className="h-5 w-5 text-black" strokeWidth={2.5} />
        </Link>
      </div>

      <div className="ds-pilo-pill mt-5">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-white">Frota · 4 em aula</p>
          <p className="text-[10px] text-white/50">Monitoramento integrado</p>
        </div>
        <Link to="/aulas-ao-vivo" className="ds-pilo-pill-cta">
          Live Track
        </Link>
      </div>
    </div>
  );
}
