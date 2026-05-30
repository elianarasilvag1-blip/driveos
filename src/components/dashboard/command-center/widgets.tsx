import { Link } from "@tanstack/react-router";
import {
  Users,
  Trophy,
  Calendar,
  AlertTriangle,
  Compass,
  TrendingUp,
  Target,
  Bell,
  CreditCard,
  FileCheck,
  Send,
  CalendarPlus,
  ChevronRight,
  Car,
  Radio,
} from "lucide-react";
import { LiveMiniMap } from "./live-mini-map";
import { cn } from "@/lib/utils";
import { DashboardWidgetCard } from "./global-search";
import { EvolutionChartWidget } from "./evolution-chart-widget";
import {
  JOURNEY_STAGES,
  KPI_STATS,
  STUDENT_ACTIONS,
  SYSTEM_ALERTS,
  TODAY_LESSONS,
} from "./mock-data";

export function KpiCardsRow() {
  const items = [
    {
      label: "Total de Alunos",
      value: KPI_STATS.totalStudents.value.toLocaleString("pt-BR"),
      suffix: KPI_STATS.totalStudents.label,
      icon: Users,
    },
    {
      label: "Aprovações Mês",
      value: KPI_STATS.monthlyApprovals.value.toString(),
      suffix: KPI_STATS.monthlyApprovals.label,
      icon: Trophy,
    },
    {
      label: "Taxa de Aprovação",
      value: `${KPI_STATS.approvalRate.value}`,
      suffix: KPI_STATS.approvalRate.label,
      icon: Target,
      highlight: true,
      delta: `+${KPI_STATS.approvalRate.delta}%`,
    },
    {
      label: "Aulas Hoje",
      value: KPI_STATS.lessonsToday.value.toString(),
      suffix: KPI_STATS.lessonsToday.label,
      icon: Calendar,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className={cn(
            "rounded-2xl border bg-white p-6 shadow-md transition-shadow hover:shadow-lg",
            "highlight" in item && item.highlight
              ? "border-[var(--ds-electric-green)]/40 ring-1 ring-[var(--ds-electric-green)]/20"
              : "border-white/20",
          )}
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm text-neutral-500">{item.label}</span>
            <div
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-xl",
                "highlight" in item && item.highlight ? "bg-[var(--ds-electric-green)]/25" : "bg-[var(--ds-electric-green)]/15",
              )}
            >
              <item.icon className="h-4 w-4 text-[var(--ds-electric-green)]" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold tracking-tight text-neutral-900">{item.value}</span>
            <span className="text-lg font-medium text-[var(--ds-electric-green)]">{item.suffix}</span>
          </div>
          {"delta" in item && item.delta && (
            <p className="mt-2 text-xs font-medium text-[var(--ds-electric-green)]">{item.delta} vs mês anterior</p>
          )}
        </div>
      ))}
    </div>
  );
}

export function LiveClassesHeroWidget() {
  return (
    <section className="chunky-card-dark p-6 sm:p-7">
      <div className="mb-4">
        <h2 className="chunky-display text-xl text-white">Aulas ao vivo</h2>
        <p className="mt-1 text-xs font-semibold text-[var(--ds-mid-gray)]">Chegando em tempo real</p>
        <div className="ds-pilo-pill mt-4">
          <div className="flex min-w-0 items-center gap-2">
            <Radio className="h-4 w-4 shrink-0 text-[var(--ds-electric-green)]" />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">4 veículos · HB20 ABC-1234</p>
              <p className="text-[10px] text-white/50">Frota premium Pilo</p>
            </div>
          </div>
          <Link to="/aulas-ao-vivo" className="ds-pilo-pill-cta">
            Live Track →
          </Link>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="overflow-hidden rounded-[18px] bg-[var(--ds-pilo-black)] lg:col-span-7">
          <LiveMiniMap />
        </div>
        <div className="grid gap-3 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
          <div className="rounded-[18px] bg-[var(--ds-pilo-black)] p-4">
            <div className="mb-2 flex items-center gap-2">
              <Car className="h-4 w-4 text-[var(--ds-electric-green)]" />
              <span className="text-xs font-medium text-white/45">Em aula agora</span>
            </div>
            <p className="chunky-display text-3xl text-white">4</p>
            <p className="text-xs text-white/40">veículos no mapa</p>
          </div>
          <div className="rounded-[18px] bg-[var(--ds-pilo-black)] p-4">
            <p className="text-xs font-medium text-white/45">Alertas ao vivo</p>
            <p className="chunky-display mt-1 text-3xl text-red-400">1</p>
            <p className="text-xs text-white/40">atenção imediata</p>
          </div>
          <div className="rounded-[18px] bg-[var(--ds-pilo-black)] p-4">
            <p className="text-xs font-medium text-white/45">Aulas hoje</p>
            <p className="chunky-display mt-1 text-3xl text-white">{KPI_STATS.lessonsToday.value}</p>
            <p className="text-xs text-white/40">agendadas</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export { EvolutionChartWidget } from "./evolution-chart-widget";

export function TodayAgendaWidget() {
  const today = new Date();
  const day = today.getDate();
  const month = today.toLocaleDateString("pt-BR", { month: "short" });

  return (
    <DashboardWidgetCard
      title="Agenda de Hoje"
      subtitle={`${day} ${month} · ${TODAY_LESSONS.length} aulas`}
      icon={<Calendar className="h-5 w-5 text-[var(--ds-electric-green)]" />}
      className="h-full"
      variant="white"
    >
      <div className="mb-4 flex gap-1 overflow-x-auto pb-1">
        {Array.from({ length: 7 }, (_, i) => {
          const d = day - 3 + i;
          const active = d === day;
          return (
            <button
              key={i}
              type="button"
              className={cn(
                "flex h-9 min-w-[36px] shrink-0 items-center justify-center rounded-lg text-xs font-medium",
                active ? "bg-[var(--ds-electric-green)] text-black" : "bg-neutral-100 text-neutral-500",
              )}
            >
              {d > 0 && d <= 31 ? d : "·"}
            </button>
          );
        })}
      </div>
      <ul className="space-y-2">
        {TODAY_LESSONS.map((lesson, i) => (
          <li
            key={i}
            className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 transition-colors hover:border-[var(--ds-electric-green)]/40"
          >
            <div className="mb-1 flex items-center justify-between">
              <span className="text-sm font-semibold text-[var(--ds-electric-green)]">{lesson.time}</span>
              <span className="text-xs text-neutral-400">{lesson.vehicle}</span>
            </div>
            <p className="text-sm font-medium text-neutral-900">{lesson.student}</p>
            <p className="text-xs text-neutral-500">Instrutor: {lesson.instructor}</p>
          </li>
        ))}
      </ul>
      <Link
        to="/agenda"
        className="mt-3 flex items-center justify-center gap-1 text-xs font-medium text-[var(--ds-electric-green)] hover:underline"
      >
        Ver agenda completa
        <ChevronRight className="h-3 w-3" />
      </Link>
    </DashboardWidgetCard>
  );
}

export function StudentActionsWidget() {
  return (
    <DashboardWidgetCard
      title="Próximos alunos para ação"
      subtitle="Quem precisa de atenção agora"
      icon={<Bell className="h-5 w-5 text-amber-500" />}
      variant="white"
    >
      <ul className="space-y-2">
        {STUDENT_ACTIONS.map((s, i) => (
          <li
            key={i}
            className="flex items-center justify-between rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5"
          >
            <div className="min-w-0">
              <span className="font-medium text-neutral-900">{s.name}</span>
              <span className="text-neutral-400"> → </span>
              <span className="text-sm text-neutral-600">{s.action}</span>
            </div>
            <span
              className={cn(
                "ml-2 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase",
                s.priority === "high" && "bg-red-500/20 text-red-400",
                s.priority === "medium" && "bg-amber-500/20 text-amber-400",
                s.priority === "success" && "bg-[var(--ds-electric-green)]/20 text-[var(--ds-electric-green)]",
              )}
            >
              {s.priority === "success" ? "apto" : s.priority === "high" ? "urgente" : "pendente"}
            </span>
          </li>
        ))}
      </ul>
    </DashboardWidgetCard>
  );
}

const QUICK_ACTIONS = [
  { label: "Marcar aula", icon: CalendarPlus, to: "/agenda" as const },
  { label: "Agendar prova", icon: FileCheck, to: "/agenda" as const },
  { label: "Cobrar aluno", icon: CreditCard, to: "/connectai" as const },
  { label: "Enviar aviso", icon: Send, to: "/connectai" as const },
];

export function QuickActionsWidget() {
  return (
    <DashboardWidgetCard
      title="Ações rápidas"
      subtitle="Atalhos do dia a dia"
      icon={<span className="text-lg">⚡</span>}
      variant="white"
    >
      <div className="grid grid-cols-2 gap-2">
        {QUICK_ACTIONS.map((a) => (
          <Link
            key={a.label}
            to={a.to}
            className="flex flex-col items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-center transition-all hover:border-[var(--ds-electric-green)]/50 hover:bg-white"
          >
            <a.icon className="h-5 w-5 text-[var(--ds-electric-green)]" />
            <span className="text-xs font-medium text-neutral-800">{a.label}</span>
          </Link>
        ))}
      </div>
    </DashboardWidgetCard>
  );
}

export function StudentJourneyWidget() {
  return (
    <DashboardWidgetCard
      title="Jornada dos Alunos"
      subtitle="Pipeline da autoescola"
      icon={<Compass className="h-5 w-5 text-[var(--ds-electric-green)]" />}
      className="col-span-full"
      variant="white"
    >
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {JOURNEY_STAGES.map((stage, i) => (
          <div
            key={stage.id}
            className="relative rounded-xl border border-neutral-200 bg-neutral-50 p-4"
          >
            {i < JOURNEY_STAGES.length - 1 && (
              <ChevronRight className="absolute -right-2 top-1/2 z-10 hidden h-4 w-4 -translate-y-1/2 text-neutral-300 lg:block" />
            )}
            <p className="text-xs font-medium text-neutral-500">{stage.label}</p>
            <p className="mt-1 text-2xl font-bold text-neutral-900">{stage.count}</p>
            {stage.alerts > 0 ? (
              <p className="mt-2 text-[10px] font-medium text-amber-600">
                {stage.alerts} alerta{stage.alerts > 1 ? "s" : ""}
              </p>
            ) : (
              <p className="mt-2 text-[10px] text-neutral-400">sem alertas</p>
            )}
          </div>
        ))}
      </div>
    </DashboardWidgetCard>
  );
}

export function SystemAlertsWidget() {
  return (
    <DashboardWidgetCard
      title="Alertas do sistema"
      subtitle="O que está travado ou em risco"
      icon={<AlertTriangle className="h-5 w-5 text-red-400" />}
      accent
      className="border-red-200 bg-gradient-to-b from-red-50 to-white"
      variant="white"
    >
      <ul className="space-y-2">
        {SYSTEM_ALERTS.map((alert) => (
          <li
            key={alert.id}
            className={cn(
              "flex items-start gap-3 rounded-xl border px-3 py-3",
              alert.severity === "critical" && "border-red-300 bg-red-50",
              alert.severity === "warning" && "border-amber-300 bg-amber-50",
              alert.severity === "info" && "border-neutral-200 bg-neutral-50",
            )}
          >
            <span className="text-base">🚨</span>
            <p className="text-sm font-medium leading-snug text-neutral-900">{alert.text}</p>
          </li>
        ))}
      </ul>
    </DashboardWidgetCard>
  );
}
