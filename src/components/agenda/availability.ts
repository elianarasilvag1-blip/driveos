import { AGENDA_END_HOUR, AGENDA_START_HOUR } from "./constants";
import { addMinutes } from "./utils";

export type BlockReason = "off_day" | "lunch" | "maintenance" | "outside_hours";

export type TimeBlock = {
  topPx: number;
  heightPx: number;
  reason: BlockReason;
  label: string;
};

const PX = 1.15;
const AGENDA_START_MIN = AGENDA_START_HOUR * 60;
const AGENDA_END_MIN = AGENDA_END_HOUR * 60;

/** Recorta o intervalo para o que aparece na grade (7h–20h) */
function block(topMin: number, endMin: number, reason: BlockReason, label: string): TimeBlock | null {
  const clipStart = Math.max(topMin, AGENDA_START_MIN);
  const clipEnd = Math.min(endMin, AGENDA_END_MIN);
  if (clipEnd <= clipStart) return null;

  const start = clipStart - AGENDA_START_MIN;
  const end = clipEnd - AGENDA_START_MIN;
  return {
    topPx: start * PX,
    heightPx: (end - start) * PX,
    reason,
    label,
  };
}

/**
 * Faixas de indisponibilidade — só o necessário na grade visível.
 * Bloqueios “fora do expediente” não são desenhados (a grade já começa às 7h).
 */
export function blocksForDay(
  day: Date,
  instructorId: string | null,
  vehicleId: string | null,
): TimeBlock[] {
  const blocks: TimeBlock[] = [];
  const dow = day.getDay();

  const lunch = block(12 * 60, 13 * 60, "lunch", "Intervalo — almoço");
  if (lunch) blocks.push(lunch);

  if (instructorId && dow === 5) {
    const friNight = block(17 * 60, AGENDA_END_MIN, "off_day", "Instrutor não atende sexta à noite");
    if (friNight) blocks.push(friNight);
  }

  if (vehicleId && dow === 3) {
    const maint = block(
      AGENDA_START_MIN,
      AGENDA_END_MIN,
      "maintenance",
      "Veículo em manutenção (quarta)",
    );
    if (maint) blocks.push(maint);
  }

  return blocks;
}

export function slotConflicts(
  start: Date,
  end: Date,
  lessons: {
    id: string;
    starts_at: string;
    ends_at: string;
    instructor_id: string | null;
    vehicle_id: string | null;
    student_id: string;
  }[],
  instructorId: string | null,
  vehicleId: string | null,
  studentId: string,
  excludeId?: string,
) {
  const conflicts: string[] = [];
  for (const l of lessons) {
    if (excludeId && l.id === excludeId) continue;
    const ls = new Date(l.starts_at);
    const le = new Date(l.ends_at);
    const overlap = start < le && end > ls;
    if (!overlap) continue;
    if (instructorId && l.instructor_id === instructorId) conflicts.push("Instrutor ocupado neste horário");
    if (vehicleId && l.vehicle_id === vehicleId) conflicts.push("Veículo ocupado neste horário");
    if (l.student_id === studentId) conflicts.push("Aluno já tem aula neste horário");
  }
  return [...new Set(conflicts)];
}

export function snapToGrid(date: Date, stepMin = 10) {
  const d = new Date(date);
  const m = Math.round(d.getMinutes() / stepMin) * stepMin;
  d.setMinutes(m, 0, 0);
  return d;
}

export function defaultSlotEnd(start: Date, durationMin: number) {
  return addMinutes(start, durationMin);
}
