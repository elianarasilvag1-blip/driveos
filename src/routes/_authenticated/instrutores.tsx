import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Loader2, UserCog, Phone, Mail } from "lucide-react";

type CnhCategory = "A" | "B" | "AB" | "C" | "D" | "E" | "ACC";
const CNH_OPTIONS: CnhCategory[] = ["A", "B", "AB", "C", "D", "E", "ACC"];
const COLORS = ["#a3e635", "#84cc16", "#22d3ee", "#a78bfa", "#fb923c", "#f43f5e", "#facc15"];

type Instructor = {
  id: string; company_id: string; full_name: string; phone: string | null;
  email: string | null; cnh_categories: CnhCategory[]; color: string; active: boolean; notes: string | null;
};

export const Route = createFileRoute("/_authenticated/instrutores")({
  component: InstructorsPage,
  head: () => ({ meta: [{ title: "Instrutores — DriveOS" }] }),
});

function InstructorsPage() {
  const [items, setItems] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Instructor | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("instructors").select("*").order("full_name");
    setLoading(false);
    if (error) return toast.error("Erro ao carregar", { description: error.message });
    setItems((data ?? []) as Instructor[]);
  };
  useEffect(() => { load(); }, []);

  const onDelete = async (id: string) => {
    if (!confirm("Remover este instrutor?")) return;
    const { error } = await supabase.from("instructors").delete().eq("id", id);
    if (error) return toast.error("Erro", { description: error.message });
    toast.success("Instrutor removido"); load();
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Instrutores</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Sua equipe de instrutores e categorias habilitadas.</p>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(null); }}>
          <DialogTrigger asChild>
            <Button size="lg" className="gap-2"><Plus className="h-4 w-4" /> Novo instrutor</Button>
          </DialogTrigger>
          <InstructorDialog editing={editing} onSaved={() => { setOpen(false); setEditing(null); load(); }} />
        </Dialog>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" /></div>
      ) : items.length === 0 ? (
        <EmptyState onClick={() => setOpen(true)} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((i) => (
            <div key={i.id} className="group rounded-2xl border border-border bg-card p-5 transition-all hover:border-border-strong">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl text-sm font-semibold text-background"
                       style={{ background: i.color }}>
                    {i.full_name.split(" ").slice(0, 2).map(p => p[0]?.toUpperCase()).join("")}
                  </div>
                  <div>
                    <p className="font-medium leading-tight">{i.full_name}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {i.active ? <span className="text-primary">● Ativo</span> : <span>○ Inativo</span>}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button size="icon" variant="ghost" onClick={() => { setEditing(i); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => onDelete(i.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </div>
              </div>
              <div className="mt-4 space-y-1.5 text-[12px] text-muted-foreground">
                {i.phone && <p className="flex items-center gap-1.5"><Phone className="h-3 w-3" />{i.phone}</p>}
                {i.email && <p className="flex items-center gap-1.5"><Mail className="h-3 w-3" />{i.email}</p>}
              </div>
              <div className="mt-3 flex flex-wrap gap-1">
                {i.cnh_categories.map(c => <Badge key={c} variant="outline" className="text-[10px]">{c}</Badge>)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EmptyState({ onClick }: { onClick: () => void }) {
  return (
    <div className="rounded-2xl border border-border bg-card flex flex-col items-center justify-center gap-3 py-20 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-elevated"><UserCog className="h-6 w-6 text-muted-foreground" /></div>
      <p className="text-sm font-medium">Nenhum instrutor cadastrado</p>
      <Button className="mt-2 gap-2" onClick={onClick}><Plus className="h-4 w-4" /> Adicionar instrutor</Button>
    </div>
  );
}

function InstructorDialog({ editing, onSaved }: { editing: Instructor | null; onSaved: () => void }) {
  const [form, setForm] = useState<Partial<Instructor>>(editing ?? { cnh_categories: ["B"], color: COLORS[0], active: true });
  const [saving, setSaving] = useState(false);

  useEffect(() => { setForm(editing ?? { cnh_categories: ["B"], color: COLORS[0], active: true }); }, [editing]);

  const toggleCat = (c: CnhCategory) => {
    const cur = form.cnh_categories ?? [];
    setForm(f => ({ ...f, cnh_categories: cur.includes(c) ? cur.filter(x => x !== c) : [...cur, c] }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.full_name?.trim()) return toast.error("Informe o nome");
    if (!form.cnh_categories?.length) return toast.error("Selecione ao menos uma categoria");
    setSaving(true);

    const payload = {
      full_name: form.full_name,
      phone: form.phone || null,
      email: form.email || null,
      cnh_categories: form.cnh_categories,
      color: form.color ?? COLORS[0],
      active: form.active ?? true,
      notes: form.notes || null,
    };

    if (editing) {
      const { error } = await supabase.from("instructors").update(payload).eq("id", editing.id);
      setSaving(false);
      if (error) return toast.error("Erro", { description: error.message });
      toast.success("Atualizado"); onSaved(); return;
    }
    const { data: { user } } = await supabase.auth.getUser();
    const { data: profile } = await supabase.from("profiles").select("company_id").eq("id", user!.id).single();
    const { error } = await supabase.from("instructors").insert({ ...payload, company_id: profile!.company_id });
    setSaving(false);
    if (error) return toast.error("Erro", { description: error.message });
    toast.success("Instrutor cadastrado"); onSaved();
  };

  return (
    <DialogContent className="max-w-lg">
      <DialogHeader>
        <DialogTitle>{editing ? "Editar instrutor" : "Novo instrutor"}</DialogTitle>
        <DialogDescription>Dados do instrutor e categorias habilitadas.</DialogDescription>
      </DialogHeader>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Nome completo *</Label>
          <Input value={form.full_name ?? ""} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} required />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Telefone</Label>
            <Input value={form.phone ?? ""} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">E-mail</Label>
            <Input type="email" value={form.email ?? ""} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          </div>
        </div>
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Categorias habilitadas</Label>
          <div className="flex flex-wrap gap-2">
            {CNH_OPTIONS.map(c => {
              const on = form.cnh_categories?.includes(c);
              return (
                <button key={c} type="button" onClick={() => toggleCat(c)}
                  className={`h-8 min-w-10 rounded-lg border px-3 text-xs font-medium transition-all ${
                    on ? "border-primary bg-primary/15 text-primary" : "border-border bg-surface text-muted-foreground hover:border-border-strong"
                  }`}>{c}</button>
              );
            })}
          </div>
        </div>
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Cor na agenda</Label>
          <div className="flex flex-wrap gap-2">
            {COLORS.map(c => (
              <button key={c} type="button" onClick={() => setForm(f => ({ ...f, color: c }))}
                className={`h-8 w-8 rounded-lg border-2 transition-all ${form.color === c ? "border-foreground scale-110" : "border-transparent"}`}
                style={{ background: c }} />
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between rounded-lg border border-border bg-surface p-3">
          <div>
            <Label className="text-sm">Instrutor ativo</Label>
            <p className="text-[11px] text-muted-foreground">Aparece nas agendas e relatórios</p>
          </div>
          <Switch checked={form.active ?? true} onCheckedChange={v => setForm(f => ({ ...f, active: v }))} />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Observações</Label>
          <Textarea rows={2} value={form.notes ?? ""} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
        </div>
        <DialogFooter>
          <Button type="submit" disabled={saving} className="gap-2">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {editing ? "Salvar" : "Cadastrar"}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
