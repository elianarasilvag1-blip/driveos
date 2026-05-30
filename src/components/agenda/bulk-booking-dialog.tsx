import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarPlus,
  Car,
  Clock,
  IdCard,
  Route,
  Sparkles,
  Trash2,
  User,
  X,
} from "lucide-react";
import { StudentSearchPicker } from "./student-search-picker";
import { EntitySearchPicker } from "./entity-search-picker";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { CATEGORY_META } from "./constants";
import { CNH_CATEGORY_META, instructorMatchesCategory, vehicleMatchesCategory } from "./cnh-meta";
import { slotConflicts } from "./availability";
import { applyCategoryDuration, formatSlotLabel, slotKey } from "./slot-utils";
import type { AgendaLesson, LessonCategory, RefInstructor, RefStudent, RefVehicle, SlotDraft } from "./types";
import "./booking-panel.css";

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  slots: SlotDraft[];
  onSlotsChange: (slots: SlotDraft[]) => void;
  students: RefStudent[];
  instructors: RefInstructor[];
  vehicles: RefVehicle[];
  lessons: AgendaLesson[];
  onSaveBulk: (payload: {
    studentId: string;
    instructorId: string | null;
    vehicleId: string | null;
    category: LessonCategory;
    slots: { start: Date; end: Date }[];
  }) => Promise<void>;
};

export function BulkBookingDialog({
  open,
  onOpenChange,
  slots,
  onSlotsChange,
  students,
  instructors,
  vehicles,
  lessons,
  onSaveBulk,
}: Props) {
  const [studentId, setStudentId] = useState("");
  const [instructorId, setInstructorId] = useState<string | null>(null);
  const [vehicleId, setVehicleId] = useState<string | null>(null);
  const [category, setCategory] = useState<LessonCategory>("comum");
  const [saving, setSaving] = useState(false);

  const student = students.find((s) => s.id === studentId);
  const cnhCategory = student?.cnh_category ?? null;
  const cnhMeta = cnhCategory ? CNH_CATEGORY_META[cnhCategory] : null;
  const remaining = student ? Math.max(0, student.credits_total - student.credits_used) : 0;
  const slotsAfterCategory = useMemo(
    () => slots.map((s) => applyCategoryDuration(s, category)),
    [slots, category],
  );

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

  const allConflicts = useMemo(() => {
    if (!studentId) return [];
    const msgs: string[] = [];
    for (const slot of slotsAfterCategory) {
      const c = slotConflicts(
        slot.start,
        slot.end,
        lessons,
        instructorId,
        vehicleId,
        studentId,
      );
      for (const line of c) {
        msgs.push(`${formatSlotLabel(slot)}: ${line}`);
      }
    }
    return msgs;
  }, [slotsAfterCategory, studentId, instructorId, vehicleId, lessons]);

  const handleStudentChange = (id: string) => {
    setStudentId(id);
    setInstructorId(null);
    setVehicleId(null);
  };

  useEffect(() => {
    if (!open) return;
    setStudentId("");
    setInstructorId(null);
    setVehicleId(null);
    setCategory("comum");
  }, [open]);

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

  useEffect(() => {
    if (!open || slots.length === 0) return;
    onSlotsChange(slots.map((s) => applyCategoryDuration(s, category)));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só ao mudar tipo/duração
  }, [category]);

  const notEnoughCredits = student != null && remaining < slotsAfterCategory.length;
  const canSave =
    slotsAfterCategory.length > 0 &&
    studentId &&
    cnhCategory &&
    instructorId &&
    vehicleId &&
    !notEnoughCredits &&
    allConflicts.length === 0 &&
    !saving;

  const removeSlot = (key: string) => {
    onSlotsChange(slots.filter((s) => slotKey(s) !== key));
  };

  const pickerKey = open ? "bulk-open" : "bulk-closed";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="booking-panel max-h-[92vh] max-w-lg gap-0 overflow-hidden rounded-2xl border-0 p-0 shadow-2xl sm:max-w-lg [&>button.absolute]:hidden">
        <div className="bp-section flex items-start justify-between gap-3 !border-b">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              Agendar {slotsAfterCategory.length || ""} aulas
            </h2>
            <p className="text-sm text-[var(--muted-foreground)]">
              Um aluno, instrutor e veículo para todos os horários
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="shrink-0 rounded-xl p-2 text-[var(--muted-foreground)] hover:bg-[var(--secondary)]"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[calc(92vh-8rem)] overflow-y-auto">
          <div className="bp-section">
            <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
              <Clock className="h-4 w-4 text-[var(--muted-foreground)]" />
              Horários selecionados ({slotsAfterCategory.length})
            </h3>
            {slotsAfterCategory.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[var(--border)] px-4 py-6 text-center text-sm text-[var(--muted-foreground)]">
                Clique nos horários vazios da agenda para selecionar.
              </p>
            ) : (
              <ul className="space-y-2">
                {slotsAfterCategory.map((slot) => (
                  <li
                    key={slotKey(slot)}
                    className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm"
                  >
                    <CalendarPlus className="h-4 w-4 shrink-0 text-[var(--muted-foreground)]" />
                    <span className="min-w-0 flex-1 text-[var(--foreground)]">{formatSlotLabel(slot)}</span>
                    <button
                      type="button"
                      onClick={() => removeSlot(slotKey(slot))}
                      className="shrink-0 rounded-lg p-1.5 text-[var(--muted-foreground)] hover:bg-[var(--secondary)] hover:text-[var(--destructive)]"
                      title="Remover horário"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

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
              <div className="bp-cnh-auto mt-3">
                <div className="bp-card-icon shrink-0">
                  <IdCard className="h-5 w-5 text-[var(--foreground)]" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-[var(--muted-foreground)]">Categoria do aluno (cadastro)</p>
                  <p className="text-sm font-semibold text-[var(--foreground)]">
                    CNH {cnhCategory} · {cnhMeta.label}
                  </p>
                </div>
              </div>
            )}
            {student && slotsAfterCategory.length > 0 && (
              <p
                className={cn(
                  "mt-2 text-sm",
                  notEnoughCredits ? "text-[var(--destructive)]" : "text-[var(--muted-foreground)]",
                )}
              >
                Serão usadas <strong>{slotsAfterCategory.length}</strong> aula(s) do saldo (
                <strong>{remaining}</strong> disponíveis).
              </p>
            )}
          </div>

          <div className="bp-section">
            <EntitySearchPicker
              key={`${pickerKey}-instructor`}
              label="Instrutor"
              icon={User}
              placeholder="Pesquisar instrutor…"
              emptyOptionsMessage="Selecione o aluno primeiro."
              options={instructorOptions}
              value={instructorId}
              onChange={setInstructorId}
              disabled={!cnhCategory}
              variant="panel"
            />
          </div>

          <div className="bp-section">
            <EntitySearchPicker
              key={`${pickerKey}-vehicle`}
              label="Veículo"
              icon={Car}
              placeholder="Pesquisar veículo…"
              emptyOptionsMessage="Selecione o aluno primeiro."
              options={vehicleOptions}
              value={vehicleId}
              onChange={setVehicleId}
              disabled={!cnhCategory}
              variant="panel"
            />
          </div>

          <div className="bp-section">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
              <Route className="h-4 w-4 text-[var(--muted-foreground)]" />
              Tipo de aula prática (todos os horários)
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
                      <TypeIcon className="h-4 w-4 shrink-0" style={{ color: meta.color }} aria-hidden />
                      <span className="text-xs text-[var(--muted-foreground)]">{meta.label}</span>
                    </div>
                    <p className="text-sm font-bold text-[var(--foreground)]">{meta.duration} min</p>
                  </button>
                );
              })}
            </div>
          </div>

          {notEnoughCredits && (
            <div className="bp-section !border-b-0">
              <p className="flex items-center gap-2 text-sm text-[var(--destructive)]">
                <AlertTriangle className="h-4 w-4" />
                Saldo insuficiente para {slotsAfterCategory.length} aulas (restam {remaining}).
              </p>
            </div>
          )}

          {allConflicts.length > 0 && (
            <div className="bp-section !border-b-0">
              <div className="max-h-32 overflow-y-auto rounded-xl border border-[var(--destructive)]/40 bg-[color-mix(in_srgb,var(--destructive)_12%,transparent)] px-4 py-3 text-xs text-[var(--destructive)]">
                {allConflicts.map((c) => (
                  <p key={c} className="mb-1">
                    {c}
                  </p>
                ))}
              </div>
            </div>
          )}

          {student && (
            <div className="bp-section">
              <div className="bp-ai-card">
                <div className="mb-2 flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  <span className="text-sm font-medium">Dica</span>
                </div>
                <p className="text-sm text-[var(--foreground)]/85">
                  Com o modo &quot;Várias aulas&quot; ativo, continue clicando na agenda para incluir ou
                  remover horários antes de confirmar.
                </p>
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
              setSaving(true);
              await onSaveBulk({
                studentId,
                instructorId,
                vehicleId,
                category,
                slots: slotsAfterCategory.map((s) => ({ start: s.start, end: s.end })),
              });
              setSaving(false);
            }}
          >
            {saving
              ? "Salvando…"
              : `Confirmar ${slotsAfterCategory.length} aula${slotsAfterCategory.length === 1 ? "" : "s"}`}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
