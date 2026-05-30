import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Loader2, Car, Fuel, Gauge } from "lucide-react";

type CnhCategory = "A" | "B" | "AB" | "C" | "D" | "E" | "ACC";
type VehicleStatus = "disponivel" | "manutencao" | "indisponivel";
const CNH_OPTIONS: CnhCategory[] = ["A", "B", "AB", "C", "D", "E", "ACC"];
const COLORS = ["#84cc16", "#22d3ee", "#a78bfa", "#fb923c", "#f43f5e", "#facc15"];

const STATUS: Record<VehicleStatus, { label: string; tone: string }> = {
  disponivel:   { label: "Disponível",     tone: "bg-primary/15 text-primary border-primary/30" },
  manutencao:   { label: "Em manutenção",  tone: "bg-chart-4/15 text-chart-4 border-chart-4/30" },
  indisponivel: { label: "Indisponível",   tone: "bg-destructive/15 text-destructive border-destructive/30" },
};

type Vehicle = {
  id: string; company_id: string; plate: string; brand: string | null; model: string;
  year: number | null; cnh_category: CnhCategory; current_km: number; fuel_type: string | null;
  status: VehicleStatus; color: string; notes: string | null;
};

export const Route = createFileRoute("/_authenticated/veiculos")({
  component: VehiclesPage,
  head: () => ({ meta: [{ title: "Veículos — DriveOS" }] }),
});

function VehiclesPage() {
  const [items, setItems] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Vehicle | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("vehicles").select("*").order("plate");
    setLoading(false);
    if (error) return toast.error("Erro", { description: error.message });
    setItems((data ?? []) as Vehicle[]);
  };
  useEffect(() => { load(); }, []);

  const onDelete = async (id: string) => {
    if (!confirm("Remover este veículo?")) return;
    const { error } = await supabase.from("vehicles").delete().eq("id", id);
    if (error) return toast.error("Erro", { description: error.message });
    toast.success("Veículo removido"); load();
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Veículos</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Frota da autoescola e disponibilidade.</p>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(null); }}>
          <DialogTrigger asChild>
            <Button size="lg" className="gap-2"><Plus className="h-4 w-4" /> Novo veículo</Button>
          </DialogTrigger>
          <VehicleDialog editing={editing} onSaved={() => { setOpen(false); setEditing(null); load(); }} />
        </Dialog>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" /></div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card flex flex-col items-center justify-center gap-3 py-20 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-elevated"><Car className="h-6 w-6 text-muted-foreground" /></div>
          <p className="text-sm font-medium">Nenhum veículo cadastrado</p>
          <Button className="mt-2 gap-2" onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Adicionar veículo</Button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(v => {
            const st = STATUS[v.status];
            return (
              <div key={v.id} className="group rounded-2xl border border-border bg-card overflow-hidden transition-all hover:border-border-strong">
                <div className="h-2" style={{ background: v.color }} />
                <div className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{v.brand}</p>
                      <p className="text-lg font-semibold leading-tight">{v.model}</p>
                      <p className="mt-1 font-mono text-sm text-muted-foreground">{v.plate}{v.year ? ` · ${v.year}` : ""}</p>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button size="icon" variant="ghost" onClick={() => { setEditing(v); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                      <Button size="icon" variant="ghost" onClick={() => onDelete(v.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className={`text-[10px] border ${st.tone}`}>{st.label}</Badge>
                    <Badge variant="outline" className="text-[10px]">CNH {v.cnh_category}</Badge>
                  </div>
                  <div className="mt-3 flex items-center gap-4 text-[12px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><Gauge className="h-3 w-3" />{v.current_km.toLocaleString("pt-BR")} km</span>
                    {v.fuel_type && <span className="inline-flex items-center gap-1"><Fuel className="h-3 w-3" />{v.fuel_type}</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function VehicleDialog({ editing, onSaved }: { editing: Vehicle | null; onSaved: () => void }) {
  const [form, setForm] = useState<Partial<Vehicle>>(editing ?? { cnh_category: "B", status: "disponivel", color: COLORS[0], current_km: 0 });
  const [saving, setSaving] = useState(false);
  useEffect(() => { setForm(editing ?? { cnh_category: "B", status: "disponivel", color: COLORS[0], current_km: 0 }); }, [editing]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.plate?.trim() || !form.model?.trim()) return toast.error("Placa e modelo são obrigatórios");
    setSaving(true);
    const payload = {
      plate: form.plate!.toUpperCase(),
      brand: form.brand || null,
      model: form.model!,
      year: form.year ?? null,
      cnh_category: form.cnh_category ?? "B",
      current_km: form.current_km ?? 0,
      fuel_type: form.fuel_type || null,
      status: form.status ?? "disponivel",
      color: form.color ?? COLORS[0],
      notes: form.notes || null,
    };
    if (editing) {
      const { error } = await supabase.from("vehicles").update(payload).eq("id", editing.id);
      setSaving(false);
      if (error) return toast.error("Erro", { description: error.message });
      toast.success("Atualizado"); onSaved(); return;
    }
    const { data: { user } } = await supabase.auth.getUser();
    const { data: profile } = await supabase.from("profiles").select("company_id").eq("id", user!.id).single();
    const { error } = await supabase.from("vehicles").insert({ ...payload, company_id: profile!.company_id });
    setSaving(false);
    if (error) return toast.error("Erro", { description: error.message });
    toast.success("Veículo cadastrado"); onSaved();
  };

  return (
    <DialogContent className="max-w-lg">
      <DialogHeader>
        <DialogTitle>{editing ? "Editar veículo" : "Novo veículo"}</DialogTitle>
        <DialogDescription>Dados do veículo da frota.</DialogDescription>
      </DialogHeader>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Placa *</Label>
            <Input value={form.plate ?? ""} onChange={e => setForm(f => ({ ...f, plate: e.target.value.toUpperCase() }))} placeholder="ABC1D23" required />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Ano</Label>
            <Input type="number" value={form.year ?? ""} onChange={e => setForm(f => ({ ...f, year: e.target.value ? Number(e.target.value) : null }))} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Marca</Label>
            <Input value={form.brand ?? ""} onChange={e => setForm(f => ({ ...f, brand: e.target.value }))} placeholder="Volkswagen" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Modelo *</Label>
            <Input value={form.model ?? ""} onChange={e => setForm(f => ({ ...f, model: e.target.value }))} placeholder="Gol" required />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Categoria CNH</Label>
            <Select value={form.cnh_category ?? "B"} onValueChange={v => setForm(f => ({ ...f, cnh_category: v as CnhCategory }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{CNH_OPTIONS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Status</Label>
            <Select value={form.status ?? "disponivel"} onValueChange={v => setForm(f => ({ ...f, status: v as VehicleStatus }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{Object.entries(STATUS).map(([k, m]) => <SelectItem key={k} value={k}>{m.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">KM atual</Label>
            <Input type="number" value={form.current_km ?? 0} onChange={e => setForm(f => ({ ...f, current_km: Number(e.target.value) }))} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Combustível</Label>
            <Input value={form.fuel_type ?? ""} onChange={e => setForm(f => ({ ...f, fuel_type: e.target.value }))} placeholder="Flex" />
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
