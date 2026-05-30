import { useCallback, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AgendaToolbar } from "./agenda-toolbar";
import { CurrentTimeIndicator } from "./current-time-indicator";
import { LessonEventCard } from "./lesson-event-card";
import { MonthView } from "./month-view";
import { BulkBookingDialog } from "./bulk-booking-dialog";
import { QuickBookingDialog } from "./quick-booking-dialog";
import {
  createSlotAtTime,
  createSlotFromMinutes,
  slotKey,
  toggleSlotInList,
} from "./slot-utils";
import {
  AGENDA_END_HOUR,
  AGENDA_START_HOUR,
  CATEGORY_META,
  DAY_LABELS,
  PX_PER_MINUTE,
} from "./constants";
import { blocksForDay } from "./availability";
import { useAgendaData } from "./use-agenda-data";
import { useCurrentTime } from "./use-current-time";
import {
  addDays,
  addMonths,
  agendaGridHeight,
  formatHour,
  getMonthGridDays,
  getMonthGridStart,
  isSameDay,
  notesWithCategory,
  startOfWeek,
  topPxForTime,
} from "./utils";
import type { AgendaLesson, AgendaView, LessonCategory, ResourceMode, SlotDraft } from "./types";
import "./agenda.css";

export function AgendaPage() {
  const [anchor, setAnchor] = useState(() => new Date());
  const [view, setView] = useState<AgendaView>("week");
  const [resourceMode, setResourceMode] = useState<ResourceMode>("all");
  const [resourceId, setResourceId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [bulkDialogOpen, setBulkDialogOpen] = useState(false);
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkSlots, setBulkSlots] = useState<SlotDraft[]>([]);
  const [slotDraft, setSlotDraft] = useState<SlotDraft | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<AgendaLesson | null>(null);
  const [dragLessonId, setDragLessonId] = useState<string | null>(null);

  const { rangeStart, rangeEnd, displayStart, viewDays } = useMemo(() => {
    if (view === "month") {
      const gridStart = getMonthGridStart(anchor);
      const monthDays = getMonthGridDays(anchor);
      return {
        rangeStart: gridStart,
        rangeEnd: addDays(gridStart, monthDays.length),
        displayStart: gridStart,
        viewDays: 0,
      };
    }
    if (view === "week") {
      const start = startOfWeek(anchor);
      return {
        rangeStart: start,
        rangeEnd: addDays(start, 7),
        displayStart: start,
        viewDays: 7,
      };
    }
    const start = new Date(anchor);
    start.setHours(0, 0, 0, 0);
    return {
      rangeStart: start,
      rangeEnd: addDays(start, 1),
      displayStart: start,
      viewDays: 1,
    };
  }, [anchor, view]);

  const { lessons, students, instructors, vehicles, loading, reload } = useAgendaData(
    rangeStart,
    rangeEnd,
  );
  const now = useCurrentTime(30_000);
  const gridH = agendaGridHeight();

  const days = useMemo(
    () => Array.from({ length: viewDays }, (_, i) => addDays(displayStart, i)),
    [displayStart, viewDays],
  );

  const filteredLessons = useMemo(() => {
    const q = search.trim().toLowerCase();
    return lessons.filter((l) => {
      if (resourceMode === "instructor" && resourceId && l.instructor_id !== resourceId) return false;
      if (resourceMode === "vehicle" && resourceId && l.vehicle_id !== resourceId) return false;
      if (resourceMode === "student" && resourceId && l.student_id !== resourceId) return false;
      if (!q) return true;
      return (
        l.student_name.toLowerCase().includes(q) ||
        (l.instructor_name?.toLowerCase().includes(q) ?? false) ||
        (l.vehicle_label?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [lessons, search, resourceMode, resourceId]);

  const toggleBulkSlot = (day: Date, minuteOffset: number) => {
    const slot = createSlotFromMinutes(day, minuteOffset, CATEGORY_META.comum.duration);
    setBulkSlots((prev) => toggleSlotInList(prev, slot));
  };

  const toggleBulkSlotAtNine = (day: Date) => {
    const slot = createSlotAtTime(day, 9, 0, CATEGORY_META.comum.duration);
    setBulkSlots((prev) => toggleSlotInList(prev, slot));
  };

  const openSlot = (day: Date, minuteOffset: number) => {
    if (bulkMode) {
      toggleBulkSlot(day, minuteOffset);
      return;
    }
    const slot = createSlotFromMinutes(day, minuteOffset, CATEGORY_META.comum.duration);
    setSlotDraft(slot);
    setSelectedLesson(null);
    setDialogOpen(true);
  };

  const openSlotAtNine = (day: Date) => {
    if (bulkMode) {
      toggleBulkSlotAtNine(day);
      return;
    }
    const slot = createSlotAtTime(day, 9, 0, CATEGORY_META.comum.duration);
    setSlotDraft(slot);
    setSelectedLesson(null);
    setDialogOpen(true);
  };

  const handleBulkModeChange = (on: boolean) => {
    setBulkMode(on);
    if (!on) setBulkSlots([]);
  };

  const goToDay = (day: Date) => {
    if (bulkMode) {
      toggleBulkSlotAtNine(day);
      return;
    }
    setAnchor(new Date(day));
    setView("day");
  };

  const navigatePrev = () => {
    if (view === "month") setAnchor((d) => addMonths(d, -1));
    else if (view === "week") setAnchor((d) => addDays(d, -7));
    else setAnchor((d) => addDays(d, -1));
  };

  const navigateNext = () => {
    if (view === "month") setAnchor((d) => addMonths(d, 1));
    else if (view === "week") setAnchor((d) => addDays(d, 7));
    else setAnchor((d) => addDays(d, 1));
  };

  const openLesson = (lesson: AgendaLesson) => {
    setSelectedLesson(lesson);
    setSlotDraft(null);
    setDialogOpen(true);
  };

  const handleSave = useCallback(
    async (payload: {
      studentId: string;
      instructorId: string | null;
      vehicleId: string | null;
      category: LessonCategory;
      start: Date;
      end: Date;
      lessonId?: string;
    }) => {
      const notes = notesWithCategory("", payload.category);
      const row = {
        student_id: payload.studentId,
        instructor_id: payload.instructorId,
        vehicle_id: payload.vehicleId,
        lesson_type: "pratica" as const,
        starts_at: payload.start.toISOString(),
        ends_at: payload.end.toISOString(),
        status: "agendada" as const,
        notes,
      };

      if (payload.lessonId) {
        const { error } = await supabase.from("lessons").update(row).eq("id", payload.lessonId);
        if (error) {
          toast.error(error.message);
          return;
        }
        toast.success("Aula atualizada");
      } else {
        const st = students.find((s) => s.id === payload.studentId);
        if (st && st.credits_total - st.credits_used <= 0) {
          toast.error("Aluno sem saldo de aulas");
          return;
        }
        const {
          data: { user },
        } = await supabase.auth.getUser();
        const { data: profile } = await supabase
          .from("profiles")
          .select("company_id")
          .eq("id", user!.id)
          .single();
        const { error } = await supabase.from("lessons").insert({
          ...row,
          company_id: profile!.company_id,
          created_by: user!.id,
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        toast.success("Aula agendada");
      }
      await reload();
    },
    [reload, students],
  );

  const handleSaveBulk = useCallback(
    async (payload: {
      studentId: string;
      instructorId: string | null;
      vehicleId: string | null;
      category: LessonCategory;
      slots: { start: Date; end: Date }[];
    }) => {
      const st = students.find((s) => s.id === payload.studentId);
      const left = st ? st.credits_total - st.credits_used : 0;
      if (!st || left < payload.slots.length) {
        toast.error("Aluno sem saldo para todas as aulas");
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();
      const { data: profile } = await supabase
        .from("profiles")
        .select("company_id")
        .eq("id", user!.id)
        .single();

      const notes = notesWithCategory("", payload.category);
      const rows = payload.slots.map((slot) => ({
        student_id: payload.studentId,
        instructor_id: payload.instructorId,
        vehicle_id: payload.vehicleId,
        lesson_type: "pratica" as const,
        starts_at: slot.start.toISOString(),
        ends_at: slot.end.toISOString(),
        status: "agendada" as const,
        notes,
        company_id: profile!.company_id,
        created_by: user!.id,
      }));

      const { error } = await supabase.from("lessons").insert(rows);
      if (error) {
        toast.error(error.message);
        return;
      }

      const n = payload.slots.length;
      toast.success(n === 1 ? "1 aula agendada" : `${n} aulas agendadas`);
      setBulkSlots([]);
      setBulkMode(false);
      setBulkDialogOpen(false);
      await reload();
    },
    [reload, students],
  );

  const onDropDay = async (day: Date, clientY: number, rectTop: number) => {
    if (!dragLessonId) return;
    const lesson = lessons.find((l) => l.id === dragLessonId);
    if (!lesson) return;

    const offsetY = clientY - rectTop;
    const totalMin = (AGENDA_END_HOUR - AGENDA_START_HOUR) * 60;
    const minute = Math.round((offsetY / gridH) * totalMin) + AGENDA_START_HOUR * 60;
    const h = Math.floor(minute / 60);
    const m = Math.round((minute % 60) / 10) * 10;

    const start = new Date(day);
    start.setHours(h, m, 0, 0);
    const duration = (new Date(lesson.ends_at).getTime() - new Date(lesson.starts_at).getTime()) / 60_000;
    const end = new Date(start.getTime() + duration * 60_000);

    const { error } = await supabase
      .from("lessons")
      .update({ starts_at: start.toISOString(), ends_at: end.toISOString() })
      .eq("id", lesson.id);

    setDragLessonId(null);
    if (error) toast.error(error.message);
    else {
      toast.success("Horário atualizado");
      await reload();
    }
  };

  const isLessonLive = (l: AgendaLesson) => {
    if (l.status === "cancelada" || l.status === "falta") return false;
    const s = new Date(l.starts_at);
    const e = new Date(l.ends_at);
    return now >= s && now <= e;
  };

  return (
    <div
      className={cn(
        "agenda-shell",
        view === "month" && "agenda-shell--month",
        bulkMode && "agenda-shell--bulk",
      )}
    >
      <AgendaToolbar
        anchor={anchor}
        view={view}
        onViewChange={setView}
        resourceMode={resourceMode}
        onResourceModeChange={setResourceMode}
        resourceId={resourceId}
        onResourceIdChange={setResourceId}
        search={search}
        onSearchChange={setSearch}
        onToday={() => setAnchor(new Date())}
        onPrev={navigatePrev}
        onNext={navigateNext}
        instructors={instructors}
        vehicles={vehicles}
        students={students}
        bulkMode={bulkMode}
        bulkSlotCount={bulkSlots.length}
        onBulkModeChange={handleBulkModeChange}
      />

      <div className={cn("flex", view === "month" && "agenda-month-body min-h-0 flex-1")}>
        <Button
          variant="outline"
          size="icon"
          className="m-4 h-12 w-12 shrink-0 self-start rounded-2xl shadow-md"
          onClick={() => {
            if (bulkMode) {
              setBulkDialogOpen(true);
              return;
            }
            if (view === "month") openSlotAtNine(anchor);
            else openSlot(displayStart, 60);
          }}
          title={bulkMode ? "Revisar horários selecionados" : "Nova aula"}
        >
          <Plus className="h-6 w-6" />
        </Button>

        {view === "month" ? (
          <MonthView
            anchor={anchor}
            now={now}
            lessons={filteredLessons}
            loading={loading}
            onDayClick={goToDay}
            onLessonClick={openLesson}
          />
        ) : (
        <div className="min-w-0 flex-1 overflow-x-auto pr-2">
          <div
            className="grid min-w-[720px]"
            style={{ gridTemplateColumns: `56px repeat(${viewDays}, minmax(100px, 1fr))` }}
          >
            <div />
            {days.map((day) => {
              const today = isSameDay(day, now);
              return (
                <div
                  key={day.toISOString()}
                  className={cn(
                    "agenda-border-b py-2 text-center",
                    today && "agenda-day-today",
                  )}
                >
                  <p className="agenda-muted text-[11px] font-medium uppercase">
                    {DAY_LABELS[day.getDay()]}
                  </p>
                  <p
                    className={cn(
                      "agenda-day-num mx-auto mt-1 flex h-9 w-9 items-center justify-center rounded-full text-lg font-medium",
                      today ? "" : "agenda-fg",
                    )}
                  >
                    {day.getDate()}
                  </p>
                </div>
              );
            })}

            <div className="agenda-border-r relative" style={{ height: gridH }}>
              {Array.from({ length: AGENDA_END_HOUR - AGENDA_START_HOUR }, (_, i) => {
                const h = AGENDA_START_HOUR + i;
                return (
                  <span
                    key={h}
                    className="agenda-time-label absolute right-2 -translate-y-1/2 text-[11px]"
                    style={{ top: i * 60 * PX_PER_MINUTE }}
                  >
                    {formatHour(h)}
                  </span>
                );
              })}
            </div>

            {days.map((day) => {
              const today = isSameDay(day, now);
              const dayLessons = filteredLessons.filter((l) =>
                isSameDay(new Date(l.starts_at), day),
              );
              const filterInstructor =
                resourceMode === "instructor" ? resourceId : null;
              const filterVehicle = resourceMode === "vehicle" ? resourceId : null;
              const blocks = blocksForDay(day, filterInstructor, filterVehicle);

              return (
                <div
                  key={day.toISOString()}
                  className={cn(
                    "agenda-border-r relative",
                    today && "agenda-today-column",
                    bulkMode && "agenda-day-column--bulk",
                  )}
                  style={{ height: gridH }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                    onDropDay(day, e.clientY, rect.top);
                  }}
                  onClick={(e) => {
                    if ((e.target as HTMLElement).closest("button")) return;
                    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                    const offsetY = e.clientY - rect.top;
                    const totalMin = (AGENDA_END_HOUR - AGENDA_START_HOUR) * 60;
                    const minute = Math.round((offsetY / gridH) * totalMin);
                    openSlot(day, minute);
                  }}
                >
                  {bulkMode &&
                    bulkSlots
                      .filter((s) => isSameDay(s.day, day))
                      .map((slot) => {
                        const mins =
                          (slot.end.getTime() - slot.start.getTime()) / 60_000;
                        return (
                          <div
                            key={slotKey(slot)}
                            className="agenda-slot-pick pointer-events-none absolute left-1 right-1 z-[5] rounded-lg"
                            style={{
                              top: topPxForTime(slot.start),
                              height: Math.max(mins * PX_PER_MINUTE, 18),
                            }}
                            title="Horário selecionado"
                          />
                        );
                      })}
                  {Array.from({ length: AGENDA_END_HOUR - AGENDA_START_HOUR }, (_, i) => (
                    <div
                      key={i}
                      className="agenda-grid-line pointer-events-none absolute left-0 right-0 border-t"
                      style={{ top: i * 60 * PX_PER_MINUTE, height: 60 * PX_PER_MINUTE }}
                    />
                  ))}

                  {blocks.map((b, idx) => (
                    <div
                      key={idx}
                      className={cn(
                        "agenda-block-pattern pointer-events-none absolute left-0 right-0",
                        b.reason === "lunch" && "agenda-block-pattern--lunch",
                      )}
                      style={{ top: b.topPx, height: b.heightPx }}
                      title={b.label}
                    />
                  ))}

                  {dayLessons.map((lesson) => {
                    const start = new Date(lesson.starts_at);
                    return (
                      <LessonEventCard
                        key={lesson.id}
                        lesson={lesson}
                        top={topPxForTime(start)}
                        isLive={isLessonLive(lesson)}
                        onClick={() => openLesson(lesson)}
                        onDragStart={() => setDragLessonId(lesson.id)}
                      />
                    );
                  })}

                  <CurrentTimeIndicator now={now} show={today} />
                </div>
              );
            })}
          </div>

          {loading && (
            <p className="agenda-muted py-8 text-center text-sm">Carregando agenda…</p>
          )}
        </div>
        )}
      </div>

      {bulkMode && bulkSlots.length > 0 && (
        <div className="agenda-bulk-bar">
          <p className="agenda-fg text-sm font-medium">
            {bulkSlots.length === 1
              ? "1 horário selecionado"
              : `${bulkSlots.length} horários selecionados`}
          </p>
          <button
            type="button"
            className="agenda-bulk-bar-clear text-sm"
            onClick={() => setBulkSlots([])}
          >
            Limpar
          </button>
          <Button
            className="agenda-btn-primary rounded-full font-semibold"
            onClick={() => setBulkDialogOpen(true)}
          >
            Revisar e agendar
          </Button>
        </div>
      )}

      <QuickBookingDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        slot={slotDraft}
        lesson={selectedLesson}
        students={students}
        instructors={instructors}
        vehicles={vehicles}
        lessons={lessons}
        onSave={handleSave}
      />

      <BulkBookingDialog
        open={bulkDialogOpen}
        onOpenChange={setBulkDialogOpen}
        slots={bulkSlots}
        onSlotsChange={setBulkSlots}
        students={students}
        instructors={instructors}
        vehicles={vehicles}
        lessons={lessons}
        onSaveBulk={handleSaveBulk}
      />
    </div>
  );
}
