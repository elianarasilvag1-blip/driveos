import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { KPI_STATS } from "./mock-data";
import { cn } from "@/lib/utils";

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setNow(new Date());
    const id = window.setInterval(tick, 30_000);
    tick();
    return () => window.clearInterval(id);
  }, []);
  const time = now.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return time;
}

/** Card flutuante preto — estilo Pilo / Uber (canto superior direito) */
export function FloatingStatusWidget({ className }: { className?: string }) {
  const time = useClock();
  const rate = KPI_STATS.approvalRate.value;

  return (
    <div
      className={cn(
        "w-[min(100%,11.5rem)] rounded-[28px] bg-black px-5 py-4 shadow-2xl shadow-black/50 ring-1 ring-white/10",
        className,
      )}
    >
      <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--ds-electric-green)]">
        Agora
      </p>
      <p className="chunky-display mt-1 text-4xl tabular-nums text-[var(--ds-white)]">{time}</p>

      <div className="my-3 h-px bg-[var(--ds-charcoal)]" />

      <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--ds-electric-green)]">
        Taxa de aprovação
      </p>
      <p className="chunky-display mt-0.5 text-3xl text-[var(--ds-white)]">
        {rate}
        <span className="text-lg">%</span>
      </p>
      <p className="mt-1 text-[10px] font-semibold text-[var(--ds-mid-gray)]">DriveOS · autoescola</p>

      <Link
        to="/aulas-ao-vivo"
        className="mt-3 flex w-full items-center justify-center rounded-full bg-[var(--ds-white)] px-3 py-2 text-[11px] font-bold text-black transition-opacity hover:opacity-90"
      >
        Live Track
      </Link>
    </div>
  );
}
