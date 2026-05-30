import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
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
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Plus, Loader2, Wallet, TrendingUp, TrendingDown, AlertTriangle,
  Check, X, Pencil, Trash2, Search, ArrowUpRight, ArrowDownRight,
} from "lucide-react";

type TxType = "receita" | "despesa";
type TxStatus = "pendente" | "pago" | "atrasado" | "cancelado";
type PaymentMethod = "dinheiro" | "pix" | "cartao_credito" | "cartao_debito" | "boleto" | "transferencia" | "outro";

type Transaction = {
  id: string; company_id: string; type: TxType; status: TxStatus;
  description: string; amount: number; category_id: string | null;
  student_id: string | null; due_date: string; paid_at: string | null;
  payment_method: PaymentMethod | null; notes: string | null;
};
type Student = { id: string; full_name: string };

export const Route = createFileRoute("/_authenticated/financeiro")({
  component: FinancePage,
  head: () => ({ meta: [{ title: "Financeiro — DriveOS" }] }),
});

const STATUS_COLORS: Record<TxStatus, string> = {
  pendente: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  pago: "bg-primary/15 text-primary border-primary/30",
  atrasado: "bg-destructive/15 text-destructive border-destructive/30",
  cancelado: "bg-muted text-muted-foreground border-border",
};
const METHOD_LABEL: Record<PaymentMethod, string> = {
  dinheiro: "Dinheiro", pix: "PIX", cartao_credito: "Crédito", cartao_debito: "Débito",
  boleto: "Boleto", transferencia: "Transferência", outro: "Outro",
};

const brl = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function FinancePage() {
  const [items, setItems] = useState<Transaction[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [filterType, setFilterType] = useState<"all" | TxType>("all");
  const [filterStatus, setFilterStatus] = useState<"all" | TxStatus>("all");
  const [q, setQ] = useState("");

  const load = async () => {
    setLoading(true);
    const [tx, st] = await Promise.all([
      supabase.from("transactions").select("*").order("due_date", { ascending: false }),
      supabase.from("students").select("id, full_name").order("full_name"),
    ]);
    setLoading(false);
    if (tx.error) return toast.error("Erro", { description: tx.error.message });
    setItems((tx.data ?? []) as Transaction[]);
    setStudents((st.data ?? []) as Student[]);
  };
  useEffect(() => { load(); }, []);

  const kpis = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    let receita = 0, despesa = 0, pendente = 0, atrasado = 0;
    for (const t of items) {
      const isLate = t.status === "pendente" && t.due_date < today;
      if (t.status === "pago") {
        if (t.type === "receita") receita += Number(t.amount);
        else despesa += Number(t.amount);
      } else if (t.status === "pendente" || t.status === "atrasado") {
        if (isLate || t.status === "atrasado") atrasado += Number(t.amount);
        else pendente += Number(t.amount);
      }
    }
    return { receita, despesa, lucro: receita - despesa, pendente, atrasado };
  }, [items]);

  const filtered = items.filter(t => {
    if (filterType !== "all" && t.type !== filterType) return false;
    if (filterStatus !== "all" && t.status !== filterStatus) return false;
    if (q && !t.description.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  const onDelete = async (id: string) => {
    if (!confirm("Remover esta transação?")) return;
    const { error } = await supabase.from("transactions").delete().eq("id", id);
    if (error) return toast.error("Erro", { description: error.message });
    toast.success("Removida"); load();
  };

  const togglePaid = async (t: Transaction) => {
    const newStatus: TxStatus = t.status === "pago" ? "pendente" : "pago";
    const paid_at = newStatus === "pago" ? new Date().toISOString().slice(0, 10) : null;
    const { error } = await supabase.from("transactions").update({ status: newStatus, paid_at }).eq("id", t.id);
    if (error) return toast.error("Erro", { description: error.message });
    toast.success(newStatus === "pago" ? "Marcado como pago" : "Reaberto");
    load();
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Financeiro</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Receitas, despesas e fluxo de caixa da autoescola.</p>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(null); }}>
          <DialogTrigger asChild>
            <Button size="lg" className="gap-2"><Plus className="h-4 w-4" /> Nova transação</Button>
          </DialogTrigger>
          <TxDialog editing={editing} students={students} onSaved={() => { setOpen(false); setEditing(null); load(); }} />
        </Dialog>
      </div>

      {/* KPIs */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Receitas (pagas)" value={brl(kpis.receita)} icon={ArrowUpRight} accent="text-primary" />
        <Kpi label="Despesas (pagas)" value={brl(kpis.despesa)} icon={ArrowDownRight} accent="text-destructive" />
        <Kpi label="Lucro líquido" value={brl(kpis.lucro)} icon={TrendingUp} accent={kpis.lucro >= 0 ? "text-primary" : "text-destructive"} />
        <Kpi label="A receber / atrasado" value={brl(kpis.pendente + kpis.atrasado)} icon={AlertTriangle} accent="text-amber-400"
             sub={`${brl(kpis.atrasado)} em atraso`} />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card p-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar por descrição…" className="pl-9" />
        </div>
        <Select value={filterType} onValueChange={(v) => setFilterType(v as "all" | TxType)}>
          <SelectTrigger className="w-[150px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os tipos</SelectItem>
            <SelectItem value="receita">Receitas</SelectItem>
            <SelectItem value="despesa">Despesas</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={(v) => setFilterStatus(v as "all" | TxStatus)}>
          <SelectTrigger className="w-[150px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os status</SelectItem>
            <SelectItem value="pendente">Pendente</SelectItem>
            <SelectItem value="pago">Pago</SelectItem>
            <SelectItem value="atrasado">Atrasado</SelectItem>
            <SelectItem value="cancelado">Cancelado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <Empty onClick={() => setOpen(true)} />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-surface-elevated/50 text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Descrição</th>
                <th className="px-4 py-3 text-left font-medium">Aluno</th>
                <th className="px-4 py-3 text-left font-medium">Vencimento</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Valor</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map(t => {
                const student = students.find(s => s.id === t.student_id);
                const today = new Date().toISOString().slice(0, 10);
                const isLate = t.status === "pendente" && t.due_date < today;
                const effectiveStatus = isLate ? "atrasado" : t.status;
                return (
                  <tr key={t.id} className="group transition-colors hover:bg-surface-elevated/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${t.type === "receita" ? "bg-primary/15 text-primary" : "bg-destructive/15 text-destructive"}`}>
                          {t.type === "receita" ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium">{t.description}</p>
                          {t.payment_method && <p className="text-[11px] text-muted-foreground">{METHOD_LABEL[t.payment_method]}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{student?.full_name ?? "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground">{new Date(t.due_date + "T00:00").toLocaleDateString("pt-BR")}</td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className={`text-[10px] capitalize ${STATUS_COLORS[effectiveStatus]}`}>{effectiveStatus}</Badge>
                    </td>
                    <td className={`px-4 py-3 text-right font-mono text-[13px] font-medium ${t.type === "receita" ? "text-primary" : "text-foreground"}`}>
                      {t.type === "despesa" && "- "}{brl(Number(t.amount))}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                        <Button size="icon" variant="ghost" onClick={() => togglePaid(t)} title={t.status === "pago" ? "Reabrir" : "Marcar como pago"}>
                          {t.status === "pago" ? <X className="h-4 w-4" /> : <Check className="h-4 w-4 text-primary" />}
                        </Button>
                        <Button size="icon" variant="ghost" onClick={() => { setEditing(t); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                        <Button size="icon" variant="ghost" onClick={() => onDelete(t.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Kpi({ label, value, icon: Icon, accent, sub }: { label: string; value: string; icon: React.ElementType; accent: string; sub?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</p>
        <Icon className={`h-4 w-4 ${accent}`} />
      </div>
      <p className={`mt-2 font-mono text-2xl font-semibold tracking-tight ${accent}`}>{value}</p>
      {sub && <p className="mt-1 text-[11px] text-muted-foreground">{sub}</p>}
    </div>
  );
}

function Empty({ onClick }: { onClick: () => void }) {
  return (
    <div className="rounded-2xl border border-border bg-card flex flex-col items-center justify-center gap-3 py-20 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-elevated"><Wallet className="h-6 w-6 text-muted-foreground" /></div>
      <p className="text-sm font-medium">Nenhuma transação ainda</p>
      <p className="text-xs text-muted-foreground">Comece a registrar receitas e despesas da sua autoescola.</p>
      <Button className="mt-2 gap-2" onClick={onClick}><Plus className="h-4 w-4" /> Nova transação</Button>
    </div>
  );
}

function TxDialog({ editing, students, onSaved }: { editing: Transaction | null; students: Student[]; onSaved: () => void }) {
  const defaults: Partial<Transaction> = {
    type: "receita", status: "pendente",
    due_date: new Date().toISOString().slice(0, 10),
    amount: 0,
  };
  const [form, setForm] = useState<Partial<Transaction>>(editing ?? defaults);
  const [saving, setSaving] = useState(false);

  useEffect(() => { setForm(editing ?? defaults); /* eslint-disable-next-line */ }, [editing]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.description?.trim()) return toast.error("Informe a descrição");
    if (!form.amount || Number(form.amount) <= 0) return toast.error("Valor inválido");
    if (!form.due_date) return toast.error("Informe o vencimento");
    setSaving(true);

    const payload = {
      type: form.type as TxType,
      status: form.status as TxStatus,
      description: form.description,
      amount: Number(form.amount),
      due_date: form.due_date,
      paid_at: form.status === "pago" ? (form.paid_at ?? new Date().toISOString().slice(0, 10)) : null,
      payment_method: (form.payment_method as PaymentMethod) || null,
      student_id: form.student_id || null,
      notes: form.notes || null,
    };

    if (editing) {
      const { error } = await supabase.from("transactions").update(payload).eq("id", editing.id);
      setSaving(false);
      if (error) return toast.error("Erro", { description: error.message });
      toast.success("Atualizada"); onSaved(); return;
    }
    const { data: { user } } = await supabase.auth.getUser();
    const { data: profile } = await supabase.from("profiles").select("company_id").eq("id", user!.id).single();
    const { error } = await supabase.from("transactions").insert({
      ...payload, company_id: profile!.company_id, created_by: user!.id,
    });
    setSaving(false);
    if (error) return toast.error("Erro", { description: error.message });
    toast.success("Transação criada"); onSaved();
  };

  return (
    <DialogContent className="max-w-lg">
      <DialogHeader>
        <DialogTitle>{editing ? "Editar transação" : "Nova transação"}</DialogTitle>
        <DialogDescription>Registre uma receita ou despesa.</DialogDescription>
      </DialogHeader>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => setForm(f => ({ ...f, type: "receita" }))}
            className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-medium transition-all ${form.type === "receita" ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-border-strong"}`}>
            <ArrowUpRight className="h-4 w-4" /> Receita
          </button>
          <button type="button" onClick={() => setForm(f => ({ ...f, type: "despesa" }))}
            className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-medium transition-all ${form.type === "despesa" ? "border-destructive bg-destructive/10 text-destructive" : "border-border text-muted-foreground hover:border-border-strong"}`}>
            <ArrowDownRight className="h-4 w-4" /> Despesa
          </button>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Descrição *</Label>
          <Input value={form.description ?? ""} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Ex: Mensalidade João Silva" required />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Valor (R$) *</Label>
            <Input type="number" step="0.01" min="0" value={form.amount ?? ""} onChange={e => setForm(f => ({ ...f, amount: Number(e.target.value) }))} required />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Vencimento *</Label>
            <Input type="date" value={form.due_date ?? ""} onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))} required />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Status</Label>
            <Select value={form.status} onValueChange={(v) => setForm(f => ({ ...f, status: v as TxStatus }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="pendente">Pendente</SelectItem>
                <SelectItem value="pago">Pago</SelectItem>
                <SelectItem value="atrasado">Atrasado</SelectItem>
                <SelectItem value="cancelado">Cancelado</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Forma de pagamento</Label>
            <Select value={form.payment_method ?? "outro"} onValueChange={(v) => setForm(f => ({ ...f, payment_method: v as PaymentMethod }))}>
              <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
              <SelectContent>
                {(Object.keys(METHOD_LABEL) as PaymentMethod[]).map(m => (
                  <SelectItem key={m} value={m}>{METHOD_LABEL[m]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {form.type === "receita" && (
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Aluno (opcional)</Label>
            <Select value={form.student_id ?? "none"} onValueChange={(v) => setForm(f => ({ ...f, student_id: v === "none" ? null : v }))}>
              <SelectTrigger><SelectValue placeholder="Vincular a um aluno" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">— Nenhum —</SelectItem>
                {students.map(s => <SelectItem key={s.id} value={s.id}>{s.full_name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Observações</Label>
          <Textarea rows={2} value={form.notes ?? ""} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
        </div>

        <DialogFooter>
          <Button type="submit" disabled={saving} className="gap-2">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {editing ? "Salvar" : "Criar transação"}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
