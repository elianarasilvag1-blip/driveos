import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Car,
  Clock,
  IdCard,
  Route,
  Sparkles,
  User,
  UserCircle,
  X,
} from "lucide-react";
import { StudentSearchPicker } from "./student-search-picker";
import { EntitySearchPicker } from "./entity-search-picker";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { CATEGORY_META } from "./constants";
import { CNH_CATEGORY_META, instructorMatchesCategory, vehicleMatchesCategory } from "./cnh-meta";
import { slotConflicts } from "./availability";
import type { AgendaLesson, LessonCategory, RefInstructor, RefStudent, RefVehicle, SlotDraft } from "./types";
import "./booking-panel.css";

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  slot: SlotDraft | null;
  lesson: AgendaLesson | null;
  students: RefStudent[];
  instructors: RefInstructor[];
  vehicles: RefVehicle[];
  lessons: AgendaLesson[];
  onSave: (payload: {
    studentId: string;
    instructorId: string | null;
    vehicleId: string | null;
    category: LessonCategory;
    start: Date;
    end: Date;
    lessonId?: string;
  }) => Promise<void>;
};

export function QuickBookingDialog({
  open,
  onOpenChange,
  slot,
  lesson,
  students,
  instructors,
  vehicles,
  lessons,
  onSave,
}: Props) {
  const [studentId, setStudentId] = useState("");
  const [instructorId, setInstructorId] = useState<string | null>(null);
  const [vehicleId, setVehicleId] = useState<string | null>(null);
  const [category, setCategory] = useState<LessonCategory>("comum");
  const [saving, setSaving] = useState(false);

  const start = lesson ? new Date(lesson.starts_at) : slot?.start;
  const end = lesson ? new Date(lesson.ends_at) : slot?.end;

  const student = students.find((s) => s.id === (lesson?.student_id ?? studentId));
  /** Categoria CNH vem do cadastro do aluno no sistema */
  const cnhCategory = student?.cnh_category ?? null;
  const cnhMeta = cnhCategory ? CNH_CATEGORY_META[cnhCategory] : null;
  const vehicle = vehicles.find((v) => v.id === vehicleId);

  const handleStudentChange = (id: string) => {
    setStudentId(id);
    setInstructorId(null);
    setVehicleId(null);
  };
  const remaining = student ? Math.max(0, student.credits_total - student.credits_used) : 0;
  const creditsPct = student && student.credits_total > 0
    ? Math.round((student.credits_used / student.credits_total) * 100)
    : 0;

  const filteredInstructors = useMemo(
    () => instructors.filter((i) => instructorMatchesCategory(i.cnh_categories, cnhCategory)),
    [instructors, cnhCategory],
  );

  const filteredVehicles = useMemo(
    () =>
      vehicles.filter(
        (v) => vehicleMatchesCategory(v.cnh_category, cnhCategory) && v.status === "disponivel",
      ),
    [vehicles, cnhCategory],
  );

  const instructorOptions = useMemo(
    () =>
      filteredInstructors.map((ins) => ({
        id: ins.id,
        primary: ins.full_name,
        secondary: `Categorias: ${ins.cnh_categories.join(", ")}`,
        searchText: `${ins.full_name} ${ins.cnh_categories.join(" ")}`,
        leading: (
          <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: ins.color }} aria-hidden />
        ),
      })),
    [filteredInstructors],
  );

  const vehicleOptions = useMemo(
    () =>
      filteredVehicles.map((v) => ({
        id: v.id,
        primary: `${v.model} · ${v.plate}`,
        secondary: `${CNH_CATEGORY_META[v.cnh_category]?.tipo ?? v.cnh_category}${v.brand ? ` · ${v.brand}` : ""}`,
        searchText: `${v.model} ${v.plate} ${v.brand ?? ""} ${v.cnh_category}`,
        leading: <Car className="h-4 w-4 shrink-0 text-[var(--muted-foreground)]" />,
      })),
    [filteredVehicles],
  );

  const conflicts = useMemo(() => {
    if (!start || !end || !studentId) return [];
    return slotConflicts(start, end, lessons, instructorId, vehicleId, studentId, lesson?.id);
  }, [start, end, studentId, instructorId, vehicleId, lessons, lesson?.id]);

  const hints = useMemo(() => {
    const out: string[] = [];
    if (student && cnhCategory) {
      out.push(
        `${student.full_name} — categoria ${cnhCategory} (${CNH_CATEGORY_META[cnhCategory].tipo}).`,
      );
    }
    const freeCar = filteredVehicles[0];
    if (freeCar && start) {
      out.push(`${freeCar.model} disponível por volta das ${start.getHours()}:00.`);
    }
    if (filteredInstructors.length > 2) {
      out.push(`${filteredInstructors[1]?.full_name ?? "Instrutor"} com agenda mais cheia.`);
    }
    if (remaining <= 1 && student) {
      out.push("Saldo baixo — considere renovar o pacote de aulas do aluno.");
    }
    return out.slice(0, 3);
  }, [student, cnhCategory, filteredVehicles, filteredInstructors, start, remaining]);

  useEffect(() => {
    if (!open) return;
    if (lesson) {
      setStudentId(lesson.student_id);
      setInstructorId(lesson.instructor_id);
      setVehicleId(lesson.vehicle_id);
      setCategory(lesson.category);
    } else if (slot) {
      setStudentId("");
      setInstructorId(null);
      setVehicleId(null);
      setCategory("comum");
    }
  }, [open, lesson, slot]);

  useEffect(() => {
    if (instructorId && !filteredInstructors.some((i) => i.id === instructorId)) {
      setInstructorId(null);
    }
  }, [cnhCategory, filteredInstructors, instructorId]);

  useEffect(() => {
    if (vehicleId && !filteredVehicles.some((v) => v.id === vehicleId)) {
      setVehicleId(null);
    }
  }, [cnhCategory, filteredVehicles, vehicleId]);

  const canSave =
    studentId &&
    cnhCategory &&
    instructorId &&
    vehicleId &&
    start &&
    end &&
    remaining > 0 &&
    conflicts.length === 0 &&
    !saving;

  const timeRange =
    start && end
      ? `${start.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })} – ${end.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`
      : "";

  const dateSubtitle =
    start
      ? start.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })
      : "";

  const pickerKey = open ? `book-${lesson?.id ?? "new"}` : "closed";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="booking-panel max-h-[92vh] max-w-md gap-0 overflow-hidden rounded-2xl border-0 p-0 shadow-2xl sm:max-w-md [&>button.absolute]:hidden">
        <div className="bp-section flex items-start justify-between gap-3 !border-b">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              {lesson ? "Editar aula" : "Nova aula"}
            </h2>
            <p className="truncate text-sm capitalize text-[var(--muted-foreground)]">
              {dateSubtitle}
              {cnhCategory ? ` · CNH ${cnhCategory}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="shrink-0 rounded-xl p-2 text-[var(--muted-foreground)] transition-colors hover:bg-[var(--secondary)]"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[calc(92vh-8rem)] overflow-y-auto">
          <div className="bp-section bp-section--student">
            <StudentSearchPicker
              key={`${pickerKey}-student`}
              students={students}
              value={studentId}
              onChange={handleStudentChange}
              variant="panel"
              panelFullWidth
            />
            {student && cnhMeta && (
              <div className="bp-cnh-auto mt-3" aria-live="polite">
                <div className="bp-card-icon shrink-0">
                  <IdCard className="h-5 w-5 text-[var(--foreground)]" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-[var(--muted-foreground)]">Categoria do aluno (cadastro)</p>
                  <p className="text-sm font-semibold text-[var(--foreground)]">
                    CNH {cnhCategory} · {cnhMeta.label}
                  </p>
                  <p className="text-xs text-[var(--muted-foreground)]">{cnhMeta.tipo}</p>
                </div>
                <span className="shrink-0 rounded-lg bg-[var(--secondary)] px-2.5 py-1 text-xs font-bold text-[var(--foreground)]">
                  {cnhCategory}
                </span>
              </div>
            )}
          </div>

          <div className="bp-section">
            <EntitySearchPicker
              key={`${pickerKey}-instructor-${cnhCategory ?? "all"}`}
              label="Instrutor"
              icon={User}
              placeholder="Pesquisar instrutor…"
              emptyListMessage="Nenhum instrutor para esta categoria"
              emptyOptionsMessage={
                cnhCategory
                  ? "Nenhum instrutor habilitado nesta categoria."
                  : "Selecione o aluno para carregar a categoria."
              }
              options={instructorOptions}
              value={instructorId}
              onChange={setInstructorId}
              disabled={!cnhCategory}
              variant="panel"
            />
          </div>

          <div className="bp-section space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2">
                <Car className="h-4 w-4 shrink-0 text-[var(--muted-foreground)]" />
                <span className="truncate text-sm font-medium text-[var(--foreground)]">
                  {vehicle?.model ?? "Selecione o veículo"}
                </span>
                {vehicle && (
                  <span className="shrink-0 rounded-md bg-[var(--secondary)] px-2 py-0.5 text-xs text-[var(--muted-foreground)]">
                    {vehicle.plate}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
                <Clock className="h-4 w-4 shrink-0" />
                <span>{timeRange}</span>
              </div>
            </div>

            <EntitySearchPicker
              key={`${pickerKey}-vehicle-${cnhCategory ?? "all"}`}
              label="Veículo"
              icon={Car}
              placeholder="Pesquisar: modelo, placa…"
              emptyListMessage="Nenhum veículo para esta categoria"
              emptyOptionsMessage={
                cnhCategory ? "Nenhum veículo disponível nesta categoria." : "Selecione o aluno primeiro."
              }
              options={vehicleOptions}
              value={vehicleId}
              onChange={setVehicleId}
              disabled={!cnhCategory}
              variant="panel"
            />

            {student && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[var(--muted-foreground)]">Créditos utilizados</span>
                  <span className="font-semibold text-[var(--foreground)]">{creditsPct}%</span>
                </div>
                <div className="bp-progress-track">
                  <div className="bp-progress-fill" style={{ width: `${creditsPct}%` }} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[var(--muted-foreground)]">Aulas restantes</span>
                  <span
                    className={cn(
                      "text-sm font-semibold",
                      remaining <= 0 ? "text-[var(--destructive)]" : "text-[var(--foreground)]",
                    )}
                  >
                    {remaining} de {student.credits_total}
                  </span>
                </div>
                {remaining <= 0 && (
                  <p className="flex items-center gap-2 text-sm font-medium text-[var(--destructive)]">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    Aluno sem saldo de aulas
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="bp-section">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
              <Route className="h-4 w-4 text-[var(--muted-foreground)]" />
              Tipo de aula prática
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {(Object.keys(CATEGORY_META) as LessonCategory[]).map((key) => {
                const meta = CATEGORY_META[key];
                const TypeIcon = meta.icon;
                const active = category === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCategory(key)}
                    className={cn("bp-type-tile", active && "bp-type-tile--active")}
                  >
                    <div className="mb-1.5 flex items-center gap-2">
                      <TypeIcon
                        className="h-4 w-4 shrink-0"
                        style={{ color: meta.color }}
                        aria-hidden
                      />
                      <span className="text-xs text-[var(--muted-foreground)]">{meta.label}</span>
                    </div>
                    <p className="text-sm font-bold text-[var(--foreground)]">{meta.duration} min</p>
                  </button>
                );
              })}
            </div>
          </div>

          {conflicts.length > 0 && (
            <div className="bp-section !border-b-0">
              <div className="rounded-xl border border-[var(--destructive)]/40 bg-[color-mix(in_srgb,var(--destructive)_12%,transparent)] px-4 py-3 text-sm text-[var(--destructive)]">
                {conflicts.map((c) => (
                  <p key={c} className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    {c}
                  </p>
                ))}
              </div>
            </div>
          )}

          {hints.length > 0 && (
            <div className="bp-section">
              <div className="bp-ai-card">
                <div className="mb-2 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[var(--foreground)]" />
                  <span className="text-sm font-medium text-[var(--foreground)]">Assistente IA</span>
                </div>
                <p className="text-sm text-[var(--foreground)]/85">{hints.join(" ")}</p>
              </div>
            </div>
          )}
        </div>

        <div className="bp-section flex items-center justify-end gap-2 !border-t !border-b-0">
          <button type="button" className="bp-btn-ghost px-4 py-2.5 text-sm" onClick={() => onOpenChange(false)}>
            Cancelar
          </button>
          <button
            type="button"
            disabled={!canSave}
            className="bp-btn-primary px-6 py-2.5 text-sm disabled:cursor-not-allowed"
            onClick={async () => {
              if (!start || !end) return;
              setSaving(true);
              await onSave({
                studentId,
                instructorId,
                vehicleId,
                category,
                start,
                end,
                lessonId: lesson?.id,
              });
              setSaving(false);
              onOpenChange(false);
            }}
          >
            {saving ? "Salvando…" : "Confirmar aula"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
