export type LessonStatus = "agendada" | "realizada" | "cancelada" | "falta";

export type LessonCategory =
  | "comum"
  | "extra"
  | "simulador"
  | "noturna"
  | "reforco"
  | "reteste";

export type AgendaView = "day" | "week" | "month";

export type ResourceMode = "all" | "instructor" | "vehicle" | "student";

/** Horário selecionado na grade (agendamento único ou em lote) */
export type SlotDraft = {
  day: Date;
  start: Date;
  end: Date;
};

export type AgendaLesson = {
  id: string;
  student_id: string;
  instructor_id: string | null;
  vehicle_id: string | null;
  lesson_type: "teorica" | "pratica";
  starts_at: string;
  ends_at: string;
  status: LessonStatus;
  notes: string | null;
  category: LessonCategory;
  student_name: string;
  instructor_name: string | null;
  instructor_color: string;
  vehicle_label: string | null;
};

import type { CnhCategory } from "./cnh-meta";

export type RefStudent = {
  id: string;
  full_name: string;
  cnh_category: CnhCategory;
  credits_total: number;
  credits_used: number;
};

export type RefInstructor = {
  id: string;
  full_name: string;
  color: string;
  cnh_categories: CnhCategory[];
};

export type RefVehicle = {
  id: string;
  plate: string;
  model: string;
  brand: string | null;
  cnh_category: CnhCategory;
  status: string;
  label: string;
};
