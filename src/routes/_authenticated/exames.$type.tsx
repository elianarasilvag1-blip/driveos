import { createFileRoute, useParams, redirect } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import {
  Plus, Pencil, Trash2, Loader2, Stethoscope, Brain, ClipboardCheck, Car, Search, CalendarDays, MapPin,
} from "lucide-react";
import {
  EXAM_LABEL, RESULT_LABEL, RESULT_COLOR, checkEligibility,
  type ExamType, type ExamResult, type StudentExamRow,
} from "@/lib/exam-rules";

const VALID: ExamType[] = ["medico", "psicotecnico", "teorica", "pratica"];

const ICON: Record<ExamType, typeof Stethoscope> = {
  medico: Stethoscope,
  psicotecnico: Brain,
  teorica: ClipboardCheck,
  pratica: Car,
};

const SUBTITLE: Record<ExamType, string> = {
  medico: "Exames médicos e clínicas parceiras.",
  psicotecnico: "Avaliações psicotécnicas dos alunos.",
  teorica: "Provas teóricas no Detran.",
  pratica: "Provas práticas de direção.",
};

export const Route = createFileRoute("/_authenticated/exames/$type")({
  beforeLoad: ({ params }) => {
    if (!VALID.includes(params.type as ExamType)) {
      throw redirect({ to: "/exames/$type", params: { type: "medico" } });
    }
  },
  component: ExamPage,
  head: ({ params }) => ({
    meta: [{ title: `${EXAM_LABEL[params.type as ExamType] ?? "Exames"} — DriveOS` }],
  }),
});

type Row = StudentExamRow & {
  id: string;
  student_id: string;
  location_id: string | null;
  location_name: string | null;
  instructor_id: string | null;
  vehicle_id: string | null;
  examiner_name: string | null;
  cost: number | null;
  notes: string | null;
  student_name?: string;
  student_status?: string;
};

type Student = { id: string; full_name: string; status: string };
type Loc = { id: string; name: string; type: ExamType };
type Instr = { id: string; full_name: string };
type Veh = { id: string; plate: string; model: string };

function ExamPage() {
  const { type } = useParams({ from: "/_authenticated/exames/$type" });
  const examType = type as ExamType;
  const Icon = ICON[examType];

  const [rows, setRows] = useState<Row[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [locations, setLocations] = useState<Loc[]>([]);
  const [instructors, setInstructors] = useState<Instr[]>([]);
  const [vehicles, setVehicles] = useState<Veh[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"todos" | ExamResult>("todos");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);

  const load = async () => {
    setLoading(true);
    const [exR, stR, lcR, inR, veR] = await Promise.all([
      supabase
        .from("student_exams")
        .select("*")
        .eq("exam_type", examType)
        .order("scheduled_at", { ascending: false }),
      supabase.from("students").select("id,full_name,status").order("full_name"),
      supabase.from("exam_locations").select("id,name,type").eq("active", true),
      supabase.from("instructors").select("id,full_name").eq("active", true),
      supabase.from("vehicles").select("id,plate,model"),
    ]);
    setLoading(false);
    if (exR.error) return toast.error("Erro", { description: exR.error.message });
    const stMap = new Map<string, Student>(((stR.data ?? []) as Student[]).map((s) => [s.id, s]));
    const enriched = (exR.data ?? []).map((r) => ({
      ...(r as Row),
      student_name: stMap.get((r as Row).student_id)?.full_name,
      student_status: stMap.get((r as Row).student_id)?.status,
    }));
    setRows(enriched as Row[]);
    setStudents((stR.data ?? []) as Student[]);
    setLocations((lcR.data ?? []) as Loc[]);
    setInstructors((inR.data ?? []) as Instr[]);
    setVehicles((veR.data ?? []) as Veh[]);
  };

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [examType]);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (filter !== "todos" && r.result !== filter) return false;
      if (search) {
        const q = search.toLowerCase();
        if (!r.student_name?.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [rows, search, filter]);

  const stats = useMemo(() => {
    const total = rows.length;
    const aprovados = rows.filter((r) => r.result === "aprovado").length;
    const reprovados = rows.filter((r) => r.result === "reprovado").length;
    const agendados = rows.filter((r) => r.result === "agendado").length;
    const taxa = total > 0 ? Math.round((aprovados / (aprovados + reprovados || 1)) * 100) : 0;
    return { total, aprovados, reprovados, agendados, taxa };
  }, [rows]);

  const onDelete = async (id: string) => {
    if (!confirm("Remover este registro?")) return;
    const { error } = await supabase.from("student_exams").delete().eq("id", id);
    if (error) return toast.error("Erro", { description: error.message });
    toast.success("Removido"); load();
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight flex items-center gap-3">
            <Icon className="h-8 w-8 text-primary" /> {EXAM_LABEL[examType]}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{SUBTITLE[examType]}</p>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(null); }}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="h-4 w-4" /> Agendar</Button>
          </DialogTrigger>
          <ExamDialog
            examType={examType}
            editing={editing}
            students={students}
            locations={locations.filter((l) => l.type === examType)}
            instructors={instructors}
            vehicles={vehicles}
            allRows={rows}
            onDone={() => { setOpen(false); setEditing(null); load(); }}
          />
        </Dialog>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatCard label="Total" value={stats.total} />
        <StatCard label="Agendados" value={stats.agendados} tone="sky" />
        <StatCard label="Aprovados" value={stats.aprovados} tone="emerald" />
        <StatCard label="Reprovados" value={stats.reprovados} tone="rose" />
        <StatCard label="Taxa de aprovação" value={`${stats.taxa}%`} tone="primary" />
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar aluno..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
          <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos status</SelectItem>
            <SelectItem value="agendado">Agendados</SelectItem>
            <SelectItem value="aprovado">Aprovados</SelectItem>
            <SelectItem value="reprovado">Reprovados</SelectItem>
            <SelectItem value="remarcado">Remarcados</SelectItem>
            <SelectItem value="faltou">Faltaram</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-2xl border border-border bg-card">
        {loading ? (
          <div className="flex items-center justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-sm text-muted-foreground">Nenhum registro encontrado.</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Aluno</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>Local</TableHead>
                <TableHead>Tentativa</TableHead>
                <TableHead>Resultado</TableHead>
                <TableHead className="w-[100px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.student_name ?? "—"}</TableCell>
                  <TableCell className="text-sm">
                    <div className="flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
                      {new Date(r.scheduled_at).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {r.location_name || locations.find((l) => l.id === r.location_id)?.name || "—"}
                  </TableCell>
                  <TableCell><Badge variant="outline">#{r.attempt_number}</Badge></TableCell>
                  <TableCell>
                    <Badge variant="outline" className={RESULT_COLOR[r.result]}>{RESULT_LABEL[r.result]}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" onClick={() => { setEditing(r); setOpen(true); }}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => onDelete(r.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, tone }: { label: string; value: string | number; tone?: "sky" | "emerald" | "rose" | "primary" }) {
  const cls = tone === "emerald" ? "text-emerald-500"
    : tone === "rose" ? "text-rose-500"
    : tone === "sky" ? "text-sky-500"
    : tone === "primary" ? "text-primary" : "text-foreground";
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`text-2xl font-semibold mt-1 ${cls}`}>{value}</div>
    </div>
  );
}

function ExamDialog({
  examType, editing, students, locations, instructors, vehicles, allRows, onDone,
}: {
  examType: ExamType;
  editing: Row | null;
  students: Student[];
  locations: Loc[];
  instructors: Instr[];
  vehicles: Veh[];
  allRows: Row[];
  onDone: () => void;
}) {
  const [studentId, setStudentId] = useState(editing?.student_id ?? "");
  const [scheduledAt, setScheduledAt] = useState(
    editing?.scheduled_at ? editing.scheduled_at.slice(0, 16) : new Date().toISOString().slice(0, 16),
  );
  const [locationId, setLocationId] = useState(editing?.location_id ?? "");
  const [instructorId, setInstructorId] = useState(editing?.instructor_id ?? "");
  const [vehicleId, setVehicleId] = useState(editing?.vehicle_id ?? "");
  const [examiner, setExaminer] = useState(editing?.examiner_name ?? "");
  const [result, setResult] = useState<ExamResult>(editing?.result ?? "agendado");
  const [score, setScore] = useState<string>(editing?.score?.toString() ?? "");
  const [attempt, setAttempt] = useState(editing?.attempt_number ?? 1);
  const [cost, setCost] = useState<string>(editing?.cost?.toString() ?? "");
  const [notes, setNotes] = useState(editing?.notes ?? "");
  const [saving, setSaving] = useState(false);

  // Motor de elegibilidade
  const eligibility = useMemo(() => {
    if (!studentId) return null;
    const student = students.find((s) => s.id === studentId);
    const studentExams = allRows.filter((r) => r.student_id === studentId);
    return checkEligibility(examType, studentExams, [], student?.status ?? null);
  }, [studentId, examType, students, allRows]);

  const save = async () => {
    if (!studentId) return toast.error("Selecione um aluno");
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    const { data: prof } = await supabase.from("profiles").select("company_id").eq("id", user!.id).single();
    const payload = {
      company_id: prof!.company_id,
      student_id: studentId,
      exam_type: examType,
      scheduled_at: new Date(scheduledAt).toISOString(),
      location_id: locationId || null,
      location_name: locations.find((l) => l.id === locationId)?.name ?? null,
      instructor_id: examType === "pratica" ? (instructorId || null) : null,
      vehicle_id: examType === "pratica" ? (vehicleId || null) : null,
      examiner_name: examiner || null,
      result,
      score: score ? Number(score) : null,
      attempt_number: attempt,
      cost: cost ? Number(cost) : null,
      notes: notes || null,
      completed_at: result === "aprovado" || result === "reprovado" ? new Date().toISOString() : null,
      created_by: user!.id,
    };
    const { error } = editing
      ? await supabase.from("student_exams").update(payload).eq("id", editing.id)
      : await supabase.from("student_exams").insert(payload);
    setSaving(false);
    if (error) return toast.error("Erro", { description: error.message });
    toast.success(editing ? "Atualizado" : "Agendado");
    onDone();
  };

  return (
    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>{editing ? "Editar" : "Agendar"} {EXAM_LABEL[examType]}</DialogTitle>
      </DialogHeader>
      <div className="space-y-4">
        <div className="grid gap-1.5">
          <Label>Aluno *</Label>
          <Select value={studentId} onValueChange={setStudentId}>
            <SelectTrigger><SelectValue placeholder="Selecione o aluno" /></SelectTrigger>
            <SelectContent className="max-h-[280px]">
              {students.map((s) => (<SelectItem key={s.id} value={s.id}>{s.full_name}</SelectItem>))}
            </SelectContent>
          </Select>
        </div>

        {eligibility && (
          <div className={`rounded-lg border p-3 text-sm ${eligibility.apto ? "border-emerald-500/30 bg-emerald-500/5" : "border-amber-500/30 bg-amber-500/5"}`}>
            <div className="font-medium mb-1">
              {eligibility.apto ? "🟢 Aluno apto para este exame" : "⚠️ Bloqueios detectados"}
            </div>
            {eligibility.reasons.length > 0 && (
              <ul className="text-xs space-y-0.5 list-disc list-inside text-muted-foreground">
                {eligibility.reasons.map((r, i) => <li key={i}>{r}</li>)}
              </ul>
            )}
            {eligibility.warnings.length > 0 && (
              <ul className="text-xs space-y-0.5 list-disc list-inside text-amber-600 mt-1">
                {eligibility.warnings.map((w, i) => <li key={i}>{w}</li>)}
              </ul>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label>Data e hora *</Label>
            <Input type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label>Tentativa</Label>
            <Input type="number" min={1} value={attempt} onChange={(e) => setAttempt(Number(e.target.value))} />
          </div>
        </div>

        <div className="grid gap-1.5">
          <Label className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> Local</Label>
          {locations.length === 0 ? (
            <div className="text-xs text-muted-foreground rounded border border-dashed p-2">
              Nenhum local cadastrado. Adicione em Configurações.
            </div>
          ) : (
            <Select value={locationId} onValueChange={setLocationId}>
              <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
              <SelectContent>
                {locations.map((l) => (<SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>))}
              </SelectContent>
            </Select>
          )}
        </div>

        {examType === "pratica" && (
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label>Instrutor</Label>
              <Select value={instructorId} onValueChange={setInstructorId}>
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {instructors.map((i) => (<SelectItem key={i.id} value={i.id}>{i.full_name}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label>Veículo</Label>
              <Select value={vehicleId} onValueChange={setVehicleId}>
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {vehicles.map((v) => (<SelectItem key={v.id} value={v.id}>{v.plate} — {v.model}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label>Examinador / Avaliador</Label>
            <Input value={examiner} onChange={(e) => setExaminer(e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label>Custo (R$)</Label>
            <Input type="number" step="0.01" value={cost} onChange={(e) => setCost(e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label>Resultado</Label>
            <Select value={result} onValueChange={(v) => setResult(v as ExamResult)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="agendado">Agendado</SelectItem>
                <SelectItem value="aprovado">Aprovado</SelectItem>
                <SelectItem value="reprovado">Reprovado</SelectItem>
                <SelectItem value="remarcado">Remarcado</SelectItem>
                <SelectItem value="faltou">Faltou</SelectItem>
                <SelectItem value="cancelado">Cancelado</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-1.5">
            <Label>Nota / Acertos</Label>
            <Input type="number" step="0.1" value={score} onChange={(e) => setScore(e.target.value)} />
          </div>
        </div>

        <div className="grid gap-1.5">
          <Label>Observações</Label>
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
        </div>
      </div>
      <DialogFooter>
        <Button onClick={save} disabled={saving} className="gap-2">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />} Salvar
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
