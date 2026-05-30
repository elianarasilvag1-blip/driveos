import { Link } from "@tanstack/react-router";
import { AlertTriangle, ChevronRight, Compass } from "lucide-react";
import { JOURNEY_STAGES, SYSTEM_ALERTS } from "./mock-data";
import { PremiumCardHeader } from "./premium-card";
import { cn } from "@/lib/utils";
const DARK_CARD = "chunky-card-dark p-6";

export function JourneyPipelineCard() {
  return (
    <div className={DARK_CARD}>
      <PremiumCardHeader
        dark
        title="Jornada dos alunos"
        subtitle="Pipeline da autoescola"
        action={<Compass className="h-5 w-5 text-white/40" />}
      />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {JOURNEY_STAGES.map((stage) => (
          <div
            key={stage.id}
            className="rounded-xl border border-[var(--ds-charcoal)] bg-[var(--ds-pilo-black)] px-3 py-2.5"
          >
            <p className="text-[10px] font-medium text-white/45">{stage.label}</p>
            <p className="text-xl font-bold text-white">{stage.count}</p>
            {stage.alerts > 0 ? (
              <p className="text-[10px] font-medium text-amber-600">{stage.alerts} alertas</p>
            ) : (
              <p className="text-[10px] text-white/35">ok</p>
            )}
          </div>
        ))}
      </div>
      <Link
        to="/alunos"
        className="mt-3 flex items-center justify-center gap-1 text-xs font-medium text-[var(--ds-electric-green)] hover:underline"
      >
        Ver todos os alunos
        <ChevronRight className="h-3 w-3" />
      </Link>
    </div>
  );
}

export function SystemAlertsCard() {
  return (
    <div className={DARK_CARD}>
      <PremiumCardHeader
        dark
        title="Alertas do sistema"
        subtitle="O que precisa de ação hoje"
        action={<AlertTriangle className="h-5 w-5 text-amber-500" />}
      />
      <ul className="space-y-2">
        {SYSTEM_ALERTS.map((alert) => (
          <li
            key={alert.id}
            className={cn(
              "rounded-xl border px-3 py-2.5 text-sm font-medium text-neutral-800",
              alert.severity === "critical" && "border-red-200 bg-red-50",
              alert.severity === "warning" && "border-amber-200 bg-amber-50",
              alert.severity === "info" && "border-neutral-200 bg-neutral-50",
            )}
          >
            {alert.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
