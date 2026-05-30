import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { CnhCategory } from "./cnh-meta";
import { parseCategory } from "./utils";
import type { AgendaLesson, RefInstructor, RefStudent, RefVehicle } from "./types";

type RawLesson = {
  id: string;
  student_id: string;
  instructor_id: string | null;
  vehicle_id: string | null;
  lesson_type: "teorica" | "pratica";
  starts_at: string;
  ends_at: string;
  status: AgendaLesson["status"];
  notes: string | null;
  students?: { full_name: string } | null;
  instructors?: { full_name: string; color: string } | null;
  vehicles?: { plate: string; model: string } | null;
};

function mapLesson(l: RawLesson): AgendaLesson {
  return {
    id: l.id,
    student_id: l.student_id,
    instructor_id: l.instructor_id,
    vehicle_id: l.vehicle_id,
    lesson_type: l.lesson_type,
    starts_at: l.starts_at,
    ends_at: l.ends_at,
    status: l.status,
    notes: l.notes,
    category: parseCategory(l.notes),
    student_name: l.students?.full_name ?? "Aluno",
    instructor_name: l.instructors?.full_name ?? null,
    instructor_color: l.instructors?.color ?? "#6e6e6e",
    vehicle_label: l.vehicles ? `${l.vehicles.model} · ${l.vehicles.plate}` : null,
  };
}

export function useAgendaData(rangeStart: Date, rangeEnd: Date) {
  const [lessons, setLessons] = useState<AgendaLesson[]>([]);
  const [students, setStudents] = useState<RefStudent[]>([]);
  const [instructors, setInstructors] = useState<RefInstructor[]>([]);
  const [vehicles, setVehicles] = useState<RefVehicle[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const [{ data: rawLessons }, { data: s }, { data: i }, { data: v }] = await Promise.all([
      supabase
        .from("lessons")
        .select("*, students(full_name), instructors(full_name, color), vehicles(plate, model)")
        .gte("starts_at", rangeStart.toISOString())
        .lt("starts_at", rangeEnd.toISOString())
        .order("starts_at"),
      supabase.from("students").select("id, full_name, cnh_category").order("full_name"),
      supabase
        .from("instructors")
        .select("id, full_name, color, cnh_categories")
        .eq("active", true)
        .order("full_name"),
      supabase.from("vehicles").select("id, plate, model, brand, cnh_category, status").order("plate"),
    ]);

    const mapped = ((rawLessons ?? []) as RawLesson[]).map(mapLesson);
    setLessons(mapped);

    const lessonCountByStudent = mapped.reduce<Record<string, number>>((acc, l) => {
      if (l.status === "cancelada") return acc;
      acc[l.student_id] = (acc[l.student_id] ?? 0) + 1;
      return acc;
    }, {});

    setStudents(
      ((s ?? []) as { id: string; full_name: string; cnh_category: CnhCategory }[]).map((st, idx) => {
        const used = lessonCountByStudent[st.id] ?? 0;
        const total = 10 + (idx % 5);
        return {
          id: st.id,
          full_name: st.full_name,
          cnh_category: st.cnh_category ?? "B",
          credits_total: total,
          credits_used: Math.min(used, total),
        };
      }),
    );

    setInstructors(
      ((i ?? []) as { id: string; full_name: string; color: string; cnh_categories: CnhCategory[] }[]).map(
        (ins) => ({
          id: ins.id,
          full_name: ins.full_name,
          color: ins.color,
          cnh_categories: ins.cnh_categories?.length ? ins.cnh_categories : (["B"] as CnhCategory[]),
        }),
      ),
    );

    setVehicles(
      ((v ?? []) as {
        id: string;
        plate: string;
        model: string;
        brand: string | null;
        cnh_category: CnhCategory;
        status: string;
      }[]).map((ve) => ({
        id: ve.id,
        plate: ve.plate,
        model: ve.model,
        brand: ve.brand,
        cnh_category: ve.cnh_category ?? "B",
        status: ve.status,
        label: `${ve.model} · ${ve.plate}`,
      })),
    );

    setLoading(false);
  }, [rangeStart, rangeEnd]);

  useEffect(() => {
    load();
  }, [load]);

  return {
    lessons,
    setLessons,
    students,
    instructors,
    vehicles,
    loading,
    reload: load,
  };
}
