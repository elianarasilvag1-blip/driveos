import { AGENDA_END_HOUR, AGENDA_START_HOUR, PX_PER_MINUTE } from "./constants";
import type { LessonCategory } from "./types";

export function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function startOfWeek(d: Date) {
  const x = startOfDay(d);
  x.setDate(x.getDate() - x.getDay());
  return x;
}

export function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export function addMinutes(d: Date, n: number) {
  return new Date(d.getTime() + n * 60_000);
}

export function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function minutesFromAgendaStart(d: Date) {
  return d.getHours() * 60 + d.getMinutes() - AGENDA_START_HOUR * 60;
}

export function agendaGridHeight() {
  return (AGENDA_END_HOUR - AGENDA_START_HOUR) * 60 * PX_PER_MINUTE;
}

export function topPxForTime(d: Date) {
  return Math.max(0, minutesFromAgendaStart(d) * PX_PER_MINUTE);
}

export function heightPxForRange(start: Date, end: Date) {
  const mins = (end.getTime() - start.getTime()) / 60_000;
  return Math.max(28, mins * PX_PER_MINUTE);
}

export function isoLocal(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function parseCategory(notes: string | null): LessonCategory {
  if (!notes) return "comum";
  const m = notes.match(/\[categoria:(\w+)\]/);
  if (m && m[1] in { comum: 1, extra: 1, simulador: 1, noturna: 1, reforco: 1, reteste: 1 }) {
    return m[1] as LessonCategory;
  }
  if (notes.toLowerCase().includes("simulador")) return "simulador";
  if (notes.toLowerCase().includes("reteste")) return "reteste";
  return "comum";
}

export function notesWithCategory(notes: string, category: LessonCategory) {
  const stripped = notes.replace(/\[categoria:\w+\]\s*/g, "").trim();
  return `[categoria:${category}] ${stripped}`.trim();
}

export function formatHour(h: number) {
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12} ${period}`;
}

export function formatTimeRange(start: Date, end: Date) {
  const fmt = (d: Date) =>
    d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", hour12: false });
  return `${fmt(start)} – ${fmt(end)}`;
}

export function startOfMonth(d: Date) {
  const x = new Date(d.getFullYear(), d.getMonth(), 1);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function addMonths(d: Date, months: number) {
  const x = new Date(d);
  x.setMonth(x.getMonth() + months);
  return x;
}

/** Primeiro dia da grade mensal (domingo da semana que contém o dia 1) */
export function getMonthGridStart(d: Date) {
  return startOfWeek(startOfMonth(d));
}

/** 5 ou 6 semanas — remove linha final se for só dias de outro mês */
export function getMonthGridDays(d: Date): Date[] {
  const gridStart = getMonthGridStart(d);
  const days = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));

  while (days.length > 28) {
    const lastWeek = days.slice(-7);
    if (lastWeek.every((day) => !isSameMonth(day, d))) {
      days.splice(-7, 7);
    } else {
      break;
    }
  }

  return days;
}

export function getMonthWeekCount(d: Date) {
  return getMonthGridDays(d).length / 7;
}

export function isSameMonth(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

/** Ex.: 9am, 2:30pm */
export function formatMonthEventTime(d: Date) {
  const h = d.getHours();
  const m = d.getMinutes();
  const h12 = h % 12 || 12;
  const suffix = h < 12 ? "am" : "pm";
  if (m === 0) return `${h12}${suffix}`;
  return `${h12}:${String(m).padStart(2, "0")}${suffix}`;
}
