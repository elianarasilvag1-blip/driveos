import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Loader2, Search, Route as RouteIcon, CheckCircle2, Circle, XCircle, Clock, ChevronRight, GraduationCap,
} from "lucide-react";
import {
  buildJourney, type StudentExamRow, type JourneyStep, type TransactionLite, checkEligibility,
} from "@/lib/exam-rules";

type Student = {
  id: string; full_name: string; status: string; cnh_category: string;
  enrollment_date: string | null;
};

export const Route = createFileRoute("/_authenticated/jornada")({
  component: JourneyPage,
  head: () => ({ meta: [{ title: "Jornada do Aluno — DriveOS" }] }),
});

function JourneyPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [exams, setExams] = useState<StudentExamRow[]>([]);
  const [txByStudent, setTxByStudent] = useState<Record<string, TransactionLite[]>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"todos" | "apto_pratica" | "bloqueado" | "concluidos">("todos");

  const load = async () => {
    setLoading(true);
    const [stR, exR, txR] = await Promise.all([
      supabase.from("students").select("id,full_name,status,cnh_category,enrollment_date").order("full_name"),
      supabase.from("student_exams").select("id,exam_type,result,scheduled_at,completed_at,score,attempt_number,student_id"),
      supabase.from("transactions").select("status,type,due_date,student_id"),
    ]);
    setLoading(false);
    setStudents((stR.data ?? []) as Student[]);
    setExams((exR.data ?? []) as (StudentExamRow & { student_id: string })[]);
    const grouped: Record<string, TransactionLite[]> = {};
    for (const t of txR.data ?? []) {
      const sid = (t as { student_id: string | null }).student_id;
      if (!sid) continue;
      (grouped[sid] ??= []).push(t as TransactionLite);
    }
    setTxByStudent(grouped);
  };
  useEffect(() => { load(); }, []);

  const enriched = useMemo(() => {
    return students.map((s) => {
      const sExams = exams.filter((e) => (e as StudentExamRow & { student_id: string }).student_id === s.id);
      const journey = buildJourney(s.status, sExams);
      const eligibilityPratica = checkEligibility("pratica", sExams, txByStudent[s.id] ?? [], s.status);
      const completed = journey.find((j) => j.key === "habilitado")?.status === "concluido";
      return { student: s, journey, eligibilityPratica, completed };
    });
  }, [students, exams, txByStudent]);

  const filtered = useMemo(() => enriched.filter(({ student, eligibilityPratica, completed }) => {
    if (search && !student.full_name.toLowerCase().includes(search.toLowerCase())) return false;
    if (filter === "apto_pratica" && (!eligibilityPratica.apto || completed)) return false;
    if (filter === "bloqueado" && eligibilityPratica.apto) return false;
    if (filter === "concluidos" && !completed) return false;
    return true;
  }), [enriched, search, filter]);

  const stats = useMemo(() => ({
    total: students.length,
    concluidos: enriched.filter((e) => e.completed).length,
    aptos: enriched.filter((e) => e.eligibilityPratica.apto && !e.completed).length,
    bloqueados: enriched.filter((e) => !e.eligibilityPratica.apto).length,
  }), [students, enriched]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight flex items-center gap-3">
            <RouteIcon className="h-8 w-8 text-primary" /> Jornada do Aluno
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Acompanhe cada etapa do caminho até a habilitação.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat label="Total" value={stats.total} />
        <Stat label="Aptos para prática" value={stats.aptos} tone="emerald" />
        <Stat label="Bloqueados" value={stats.bloqueados} tone="amber" />
        <Stat label="Habilitados" value={stats.concluidos} tone="primary" />
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar aluno..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
          <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os alunos</SelectItem>
            <SelectItem value="apto_pratica">🟢 Aptos para prática</SelectItem>
            <SelectItem value="bloqueado">⚠️ Bloqueados</SelectItem>
            <SelectItem value="concluidos">🎓 Habilitados</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
          Nenhum aluno encontrado.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(({ student, journey, eligibilityPratica, completed }) => (
            <JourneyCard key={student.id} student={student} journey={journey} eligibility={eligibilityPratica} completed={completed} />
          ))}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone?: "emerald" | "amber" | "primary" }) {
  const cls = tone === "emerald" ? "text-emerald-500"
    : tone === "amber" ? "text-amber-500"
    : tone === "primary" ? "text-primary"
    : "text-foreground";
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`text-2xl font-semibold mt-1 ${cls}`}>{value}</div>
    </div>
  );
}

function JourneyCard({
  student, journey, eligibility, completed,
}: {
  student: Student;
  journey: JourneyStep[];
  eligibility: ReturnType<typeof checkEligibility>;
  completed: boolean;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-gradient-primary flex items-center justify-center text-primary-foreground font-semibold">
            {student.full_name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
          </div>
          <div>
            <div className="font-semibold flex items-center gap-2 flex-wrap">
              {student.full_name}
              <Badge variant="outline" className="text-[10px]">CNH {student.cnh_category}</Badge>
              {completed && <Badge className="bg-emerald-500 text-white text-[10px] gap-1"><GraduationCap className="h-3 w-3" /> Habilitado</Badge>}
            </div>
            <div className="text-xs text-muted-foreground capitalize">{student.status}</div>
          </div>
        </div>
        <Link to="/alunos">
          <Button variant="ghost" size="sm" className="gap-1">Ver aluno <ChevronRight className="h-4 w-4" /></Button>
        </Link>
      </div>

      {/* Timeline */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1">
        {journey.map((step, idx) => (
          <div key={step.key} className="flex items-center gap-1 shrink-0">
            <StepBadge step={step} />
            {idx < journey.length - 1 && (
              <div className={`h-0.5 w-8 ${step.status === "concluido" ? "bg-emerald-500" : "bg-border"}`} />
            )}
          </div>
        ))}
      </div>

      {/* Eligibility status para prática */}
      {!completed && (
        <div className={`mt-4 rounded-lg border p-3 text-sm ${eligibility.apto ? "border-emerald-500/30 bg-emerald-500/5" : "border-amber-500/30 bg-amber-500/5"}`}>
          <div className="font-medium mb-1">
            {eligibility.apto ? "🟢 Apto para prova prática" : "⚠️ Pendências para prova prática"}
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
    </div>
  );
}

function StepBadge({ step }: { step: JourneyStep }) {
  const cfg = {
    concluido: { Icon: CheckCircle2, cls: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30" },
    agendado: { Icon: Clock, cls: "bg-sky-500/15 text-sky-600 border-sky-500/30" },
    reprovado: { Icon: XCircle, cls: "bg-rose-500/15 text-rose-600 border-rose-500/30" },
    pendente: { Icon: Circle, cls: "bg-muted text-muted-foreground border-border" },
  }[step.status];
  return (
    <div className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${cfg.cls}`}>
      <cfg.Icon className="h-3.5 w-3.5" />
      <span>{step.label}</span>
      {step.attempts != null && step.attempts > 1 && (
        <span className="opacity-60">×{step.attempts}</span>
      )}
    </div>
  );
}
