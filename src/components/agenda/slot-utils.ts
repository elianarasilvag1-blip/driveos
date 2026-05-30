import { AGENDA_START_HOUR, CATEGORY_META } from "./constants";
import type { LessonCategory, SlotDraft } from "./types";

export function slotKey(slot: SlotDraft): string {
  return slot.start.toISOString();
}

export function createSlotFromMinutes(
  day: Date,
  minuteOffset: number,
  durationMinutes: number,
): SlotDraft {
  const start = new Date(day);
  start.setHours(AGENDA_START_HOUR, 0, 0, 0);
  start.setMinutes(start.getMinutes() + minuteOffset);
  const end = new Date(start);
  end.setMinutes(end.getMinutes() + durationMinutes);
  return { day, start, end };
}

export function createSlotAtTime(
  day: Date,
  hours: number,
  minutes: number,
  durationMinutes: number,
): SlotDraft {
  const start = new Date(day);
  start.setHours(hours, minutes, 0, 0);
  const end = new Date(start);
  end.setMinutes(end.getMinutes() + durationMinutes);
  return { day, start, end };
}

export function applyCategoryDuration(slot: SlotDraft, category: LessonCategory): SlotDraft {
  const duration = CATEGORY_META[category].duration;
  const end = new Date(slot.start);
  end.setMinutes(end.getMinutes() + duration);
  return { ...slot, end };
}

export function formatSlotLabel(slot: SlotDraft): string {
  const date = slot.start.toLocaleDateString("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
  const start = slot.start.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const end = slot.end.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  return `${date} · ${start} – ${end}`;
}

export function toggleSlotInList(slots: SlotDraft[], next: SlotDraft): SlotDraft[] {
  const key = slotKey(next);
  const idx = slots.findIndex((s) => slotKey(s) === key);
  if (idx >= 0) {
    return slots.filter((_, i) => i !== idx);
  }
  return [...slots, next].sort((a, b) => a.start.getTime() - b.start.getTime());
}
