import {
  Car,
  CarFront,
  ClipboardCheck,
  Moon,
  MonitorPlay,
  Plus,
  type LucideIcon,
} from "lucide-react";
import type { LessonCategory } from "./types";

export const AGENDA_START_HOUR = 7;
export const AGENDA_END_HOUR = 20;
export const PX_PER_MINUTE = 1.15;
export const DEFAULT_LESSON_MINUTES = 50;

export const DAY_LABELS = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"];

export const MONTH_DAY_LABELS = ["DOM.", "SEG.", "TER.", "QUA.", "QUI.", "SEX.", "SÁB."];

export const MONTH_VISIBLE_EVENTS = 3;

export const CATEGORY_META: Record<
  LessonCategory,
  { label: string; color: string; bg: string; duration: number; icon: LucideIcon }
> = {
  comum: { label: "Aula comum", color: "#9db300", bg: "#d4ff0022", duration: 50, icon: Car },
  extra: { label: "Aula extra", color: "#eab308", bg: "#eab30822", duration: 50, icon: Plus },
  simulador: {
    label: "Simulador",
    color: "#a855f7",
    bg: "#a855f722",
    duration: 45,
    icon: MonitorPlay,
  },
  noturna: { label: "Noturna", color: "#6366f1", bg: "#6366f122", duration: 50, icon: Moon },
  reforco: { label: "Reforço", color: "#14b8a6", bg: "#14b8a622", duration: 50, icon: CarFront },
  reteste: { label: "Reteste", color: "#ef4444", bg: "#ef444422", duration: 60, icon: ClipboardCheck },
};

export const STATUS_META = {
  agendada: { label: "Confirmada", dot: "#22c55e", ring: "ring-emerald-500/40" },
  realizada: { label: "Concluída", dot: "#22c55e", ring: "ring-emerald-500/30" },
  cancelada: { label: "Cancelada", dot: "#ef4444", ring: "ring-red-500/30" },
  falta: { label: "Falta", dot: "#ef4444", ring: "ring-red-500/40" },
} as const;
