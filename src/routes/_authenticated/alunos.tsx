import { createFileRoute, Link } from "@tanstack/react-router";
import { getRouteApi } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { fetchStudents } from "@/lib/supabase/students";
import { queryKeys } from "@/lib/query-client";
import {
  StudentsHub,
  STUDENT_CAT_MAP,
  type StudentCategoryTab,
} from "@/components/alunos/students-hub";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Plus, Search, Users, Pencil, Trash2, Phone, Mail, MapPin, Loader2, GraduationCap, FileSignature,
} from "lucide-react";
type StudentStatus =
  | "lead" | "matriculado" | "aulas_teoricas" | "aulas_praticas"
  | "exame" | "aprovado" | "reprovado" | "cancelado";

type CnhCategory = "A" | "B" | "AB" | "C" | "D" | "E" | "ACC";

type Student = {
  id: string;
  company_id: string;
  full_name: string;
  cpf: string | null;
  rg: string | null;
  birth_date: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zip_code: string | null;
  cnh_category: CnhCategory;
  status: StudentStatus;
  enrollment_date: string | null;
  contract_value: number | null;
  notes: string | null;
  avatar_url: string | null;
  created_at: string;
};

const STATUS_META: Record<StudentStatus, { label: string; tone: string }> = {
  lead:           { label: "Lead",           tone: "bg-muted text-muted-foreground border-border" },
  matriculado:    { label: "Matriculado",    tone: "bg-primary/15 text-primary border-primary/30" },
  aulas_teoricas: { label: "Aulas Teóricas", tone: "bg-chart-2/15 text-chart-2 border-chart-2/30" },
  aulas_praticas: { label: "Aulas Práticas", tone: "bg-chart-3/15 text-chart-3 border-chart-3/30" },
  exame:          { label: "Exame",          tone: "bg-chart-4/15 text-chart-4 border-chart-4/30" },
  aprovado:       { label: "Aprovado",       tone: "bg-primary/20 text-primary border-primary/40" },
  reprovado:      { label: "Reprovado",      tone: "bg-destructive/15 text-destructive border-destructive/30" },
  cancelado:      { label: "Cancelado",      tone: "bg-muted text-muted-foreground border-border" },
};

const CNH_OPTIONS: CnhCategory[] = ["A", "B", "AB", "C", "D", "E", "ACC"];

const authedRoute = getRouteApi("/_authenticated");

export const Route = createFileRoute("/_authenticated/alunos")({
  component: StudentsPage,
  head: () => ({ meta: [{ title: "Alunos — DriveOS" }] }),
});

function StudentsPage() {
  const { companyCtx } = authedRoute.useRouteContext();
  const queryClient = useQueryClient();
  const { data: students = [], isLoading: loading } = useQuery({
    queryKey: queryKeys.students,
    queryFn: fetchStudents,
  });
  const [view, setView] = useState<"hub" | "list">("hub");
  const [categoryTab, setCategoryTab] = useState<StudentCategoryTab>("Cat B");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StudentStatus | "all">("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);

  const firstName = companyCtx.userName?.split(" ")[0] ?? "Admin";

  const invalidateStudents = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.students });
  };

  const byCategory = useMemo(() => {
    const cat = STUDENT_CAT_MAP[categoryTab];
    if (!cat) return students as Student[];
    if (cat === "renovacao") return students as Student[];
    return (students as Student[]).filter((s) => s.cnh_category === cat);
  }, [students, categoryTab]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (byCategory as Student[]).filter((s) => {
      if (statusFilter !== "all" && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.full_name.toLowerCase().includes(q) ||
        s.email?.toLowerCase().includes(q) ||
        s.phone?.toLowerCase().includes(q) ||
        s.cpf?.toLowerCase().includes(q)
      );
    });
  }, [byCategory, search, statusFilter]);

  const stats = useMemo(() => {
    const total = students.length;
    const active = students.filter(s => ["matriculado","aulas_teoricas","aulas_praticas","exame"].includes(s.status)).length;
    const approved = students.filter(s => s.status === "aprovado").length;
    const leads = students.filter(s => s.status === "lead").length;
    return { total, active, approved, leads };
  }, [students]);

  const onDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja remover este aluno?")) return;
    const { error } = await supabase.from("students").delete().eq("id", id);
    if (error) { toast.error("Erro ao remover", { description: error.message }); return; }
    toast.success("Aluno removido");
    invalidateStudents();
  };

  return (
    <div className="min-h-full bg-[#000000]">
      <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) setEditing(null); }}>
        <StudentDialog
          editing={editing}
          onSaved={() => { setDialogOpen(false); setEditing(null); invalidateStudents(); }}
        />
      </Dialog>

      {view === "hub" ? (
        <StudentsHub
          firstName={firstName}
          stats={stats}
          students={byCategory}
          categoryTab={categoryTab}
          onCategoryTab={setCategoryTab}
          onNewStudent={() => setDialogOpen(true)}
          onShowList={() => setView("list")}
        />
      ) : (
        <div className="mx-auto max-w-7xl space-y-6 px-6 py-8 text-white">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <button
                type="button"
                onClick={() => setView("hub")}
                className="mb-3 inline-flex items-center gap-1.5 text-sm text-[#84cc16] hover:text-[#a3e635]"
              >
                <ChevronLeft className="h-4 w-4" /> Voltar ao painel
              </button>
              <h1 className="text-3xl font-bold tracking-tight">Lista de alunos</h1>
              <p className="mt-1.5 text-sm text-[#a3a3a3]">
                {filtered.length} aluno(s) · categoria {categoryTab}
              </p>
            </div>
            <Button
              size="lg"
              className="gap-2 bg-[#a3e635] text-black hover:bg-[#bef264]"
              onClick={() => setDialogOpen(true)}
            >
              <Plus className="h-4 w-4" /> Novo aluno
            </Button>
          </div>

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome, e-mail, telefone ou CPF…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as StudentStatus | "all")}>
          <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os status</SelectItem>
            {Object.entries(STATUS_META).map(([k, m]) => (
              <SelectItem key={k} value={k}>{m.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Lista */}
      <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#111111]">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-elevated">
              <Users className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium">Nenhum aluno encontrado</p>
            <p className="text-xs text-muted-foreground max-w-sm">
              {students.length === 0
                ? "Comece adicionando seu primeiro aluno. Você pode importar depois."
                : "Ajuste os filtros para encontrar o que procura."}
            </p>
            {students.length === 0 && (
              <Button className="mt-2 gap-2" onClick={() => setDialogOpen(true)}>
                <Plus className="h-4 w-4" /> Adicionar primeiro aluno
              </Button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filtered.map((s) => {
              const meta = STATUS_META[s.status];
              return (
                <div key={s.id} className="group flex items-center gap-4 border-b border-white/[0.04] px-5 py-4 transition-colors last:border-0 hover:bg-white/[0.03]">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-gradient-primary text-primary-foreground text-xs font-semibold">
                      {initials(s.full_name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-medium">{s.full_name}</p>
                      <Badge variant="outline" className={`text-[10px] border ${meta.tone}`}>{meta.label}</Badge>
                      <span className="text-[10px] text-muted-foreground border border-border rounded px-1.5 py-0.5">
                        CNH {s.cnh_category}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-muted-foreground">
                      {s.phone && <span className="inline-flex items-center gap-1"><Phone className="h-3 w-3" />{s.phone}</span>}
                      {s.email && <span className="inline-flex items-center gap-1"><Mail className="h-3 w-3" />{s.email}</span>}
                      {s.city && <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{s.city}{s.state ? `/${s.state}` : ""}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button size="icon" variant="ghost" asChild title="Gerar contrato">
                      <Link to="/contratos/novo" search={{ studentId: s.id }}>
                        <FileSignature className="h-4 w-4 text-primary" />
                      </Link>
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => { setEditing(s); setDialogOpen(true); }}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => onDelete(s.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
        </div>
      )}
    </div>
  );
}

function initials(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map(p => p[0]?.toUpperCase() ?? "").join("");
}

function StudentDialog({ editing, onSaved }: { editing: Student | null; onSaved: () => void }) {
  const [form, setForm] = useState<Partial<Student>>(editing ?? { cnh_category: "B", status: "lead" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(editing ?? { cnh_category: "B", status: "lead" });
  }, [editing]);

  const set = <K extends keyof Student>(k: K, v: Student[K] | null) =>
    setForm((f) => ({ ...f, [k]: v }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.full_name?.trim()) { toast.error("Informe o nome do aluno"); return; }
    setSaving(true);

    if (editing) {
      const { error } = await supabase.from("students").update({
        full_name: form.full_name,
        cpf: form.cpf || null,
        rg: form.rg || null,
        birth_date: form.birth_date || null,
        phone: form.phone || null,
        email: form.email || null,
        address: form.address || null,
        city: form.city || null,
        state: form.state || null,
        zip_code: form.zip_code || null,
        cnh_category: form.cnh_category ?? "B",
        status: form.status ?? "lead",
        enrollment_date: form.enrollment_date || null,
        contract_value: form.contract_value ?? null,
        notes: form.notes || null,
      }).eq("id", editing.id);
      setSaving(false);
      if (error) { toast.error("Erro ao salvar", { description: error.message }); return; }
      toast.success("Aluno atualizado");
      onSaved();
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    const { data: profile } = await supabase.from("profiles").select("company_id").eq("id", user!.id).single();
    if (!profile) { setSaving(false); toast.error("Empresa não encontrada"); return; }

    const { error } = await supabase.from("students").insert({
      company_id: profile.company_id,
      created_by: user!.id,
      full_name: form.full_name!,
      cpf: form.cpf || null,
      rg: form.rg || null,
      birth_date: form.birth_date || null,
      phone: form.phone || null,
      email: form.email || null,
      address: form.address || null,
      city: form.city || null,
      state: form.state || null,
      zip_code: form.zip_code || null,
      cnh_category: form.cnh_category ?? "B",
      status: form.status ?? "lead",
      enrollment_date: form.enrollment_date || null,
      contract_value: form.contract_value ?? null,
      notes: form.notes || null,
    });
    setSaving(false);
    if (error) { toast.error("Erro ao cadastrar", { description: error.message }); return; }
    toast.success("Aluno cadastrado");
    onSaved();
  };

  return (
    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>{editing ? "Editar aluno" : "Novo aluno"}</DialogTitle>
        <DialogDescription>
          Preencha os dados do aluno. Você pode atualizar e completar depois.
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={onSubmit} className="space-y-5">
        <Section title="Dados pessoais">
          <Field label="Nome completo *" className="sm:col-span-2">
            <Input value={form.full_name ?? ""} onChange={(e) => set("full_name", e.target.value)} required />
          </Field>
          <Field label="CPF">
            <Input value={form.cpf ?? ""} onChange={(e) => set("cpf", e.target.value)} placeholder="000.000.000-00" />
          </Field>
          <Field label="RG">
            <Input value={form.rg ?? ""} onChange={(e) => set("rg", e.target.value)} />
          </Field>
          <Field label="Data de nascimento">
            <Input type="date" value={form.birth_date ?? ""} onChange={(e) => set("birth_date", e.target.value)} />
          </Field>
          <Field label="Telefone / WhatsApp">
            <Input value={form.phone ?? ""} onChange={(e) => set("phone", e.target.value)} placeholder="(11) 99999-9999" />
          </Field>
          <Field label="E-mail" className="sm:col-span-2">
            <Input type="email" value={form.email ?? ""} onChange={(e) => set("email", e.target.value)} />
          </Field>
        </Section>

        <Section title="Endereço">
          <Field label="Endereço" className="sm:col-span-2">
            <Input value={form.address ?? ""} onChange={(e) => set("address", e.target.value)} />
          </Field>
          <Field label="Cidade">
            <Input value={form.city ?? ""} onChange={(e) => set("city", e.target.value)} />
          </Field>
          <Field label="UF">
            <Input maxLength={2} value={form.state ?? ""} onChange={(e) => set("state", e.target.value.toUpperCase())} />
          </Field>
          <Field label="CEP">
            <Input value={form.zip_code ?? ""} onChange={(e) => set("zip_code", e.target.value)} />
          </Field>
        </Section>

        <Section title="Habilitação & contrato">
          <Field label="Categoria CNH">
            <Select value={form.cnh_category ?? "B"} onValueChange={(v) => set("cnh_category", v as CnhCategory)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {CNH_OPTIONS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Status no processo">
            <Select value={form.status ?? "lead"} onValueChange={(v) => set("status", v as StudentStatus)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(STATUS_META).map(([k, m]) => (
                  <SelectItem key={k} value={k}>{m.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Data de matrícula">
            <Input type="date" value={form.enrollment_date ?? ""} onChange={(e) => set("enrollment_date", e.target.value)} />
          </Field>
          <Field label="Valor do contrato (R$)">
            <Input
              type="number" step="0.01" min="0"
              value={form.contract_value ?? ""}
              onChange={(e) => set("contract_value", e.target.value ? Number(e.target.value) : null)}
            />
          </Field>
          <Field label="Observações" className="sm:col-span-2">
            <Textarea rows={3} value={form.notes ?? ""} onChange={(e) => set("notes", e.target.value)} />
          </Field>
        </Section>

        <DialogFooter>
          <Button type="submit" disabled={saving} className="gap-2">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {editing ? "Salvar alterações" : "Cadastrar aluno"}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-3 text-[11px] uppercase tracking-wider text-muted-foreground">{title}</h3>
      <div className="grid gap-3 sm:grid-cols-2">{children}</div>
    </div>
  );
}

function Field({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}
