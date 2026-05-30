import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Loader2, MapPin, Settings as SettingsIcon } from "lucide-react";

type LocationType = "medico" | "psicotecnico" | "teorica" | "pratica";

const TYPE_LABEL: Record<LocationType, string> = {
  medico: "Clínica Médica",
  psicotecnico: "Psicotécnico",
  teorica: "Sala Teórica",
  pratica: "Local Prática",
};

type ExamLocation = {
  id: string;
  company_id: string;
  name: string;
  type: LocationType;
  address: string | null;
  phone: string | null;
  notes: string | null;
  active: boolean;
};

export const Route = createFileRoute("/_authenticated/configuracoes")({
  component: ConfigPage,
  head: () => ({ meta: [{ title: "Configurações — DriveOS" }] }),
});

function ConfigPage() {
  const [items, setItems] = useState<ExamLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ExamLocation | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("exam_locations").select("*").order("name");
    setLoading(false);
    if (error) return toast.error("Erro", { description: error.message });
    setItems((data ?? []) as ExamLocation[]);
  };
  useEffect(() => { load(); }, []);

  const onDelete = async (id: string) => {
    if (!confirm("Remover este local?")) return;
    const { error } = await supabase.from("exam_locations").delete().eq("id", id);
    if (error) return toast.error("Erro", { description: error.message });
    toast.success("Local removido"); load();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-6 py-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight flex items-center gap-3">
          <SettingsIcon className="h-7 w-7 text-primary" /> Configurações
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">Gerencie locais de prova, clínicas e parceiros.</p>
      </div>

      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-lg font-semibold flex items-center gap-2"><MapPin className="h-5 w-5 text-primary" /> Locais de Prova & Clínicas</h2>
            <p className="text-sm text-muted-foreground">Cadastre clínicas médicas, salas teóricas e locais de prova prática.</p>
          </div>
          <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(null); }}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Plus className="h-4 w-4" /> Novo local</Button>
            </DialogTrigger>
            <LocationDialog editing={editing} onDone={() => { setOpen(false); setEditing(null); load(); }} />
          </Dialog>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
            Nenhum local cadastrado ainda.
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {items.map((loc) => (
              <div key={loc.id} className="rounded-xl border border-border bg-background p-4 flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-medium truncate">{loc.name}</span>
                    <Badge variant="outline" className="text-[10px]">{TYPE_LABEL[loc.type]}</Badge>
                    {!loc.active && <Badge variant="secondary" className="text-[10px]">Inativo</Badge>}
                  </div>
                  {loc.address && <div className="text-xs text-muted-foreground truncate">{loc.address}</div>}
                  {loc.phone && <div className="text-xs text-muted-foreground">{loc.phone}</div>}
                </div>
                <div className="flex gap-1">
                  <Button size="icon" variant="ghost" onClick={() => { setEditing(loc); setOpen(true); }}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => onDelete(loc.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function LocationDialog({ editing, onDone }: { editing: ExamLocation | null; onDone: () => void }) {
  const [name, setName] = useState(editing?.name ?? "");
  const [type, setType] = useState<LocationType>(editing?.type ?? "medico");
  const [address, setAddress] = useState(editing?.address ?? "");
  const [phone, setPhone] = useState(editing?.phone ?? "");
  const [notes, setNotes] = useState(editing?.notes ?? "");
  const [active, setActive] = useState(editing?.active ?? true);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!name.trim()) return toast.error("Informe o nome");
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    const { data: prof } = await supabase.from("profiles").select("company_id").eq("id", user!.id).single();
    const payload = {
      name: name.trim(), type, address: address || null,
      phone: phone || null, notes: notes || null, active,
      company_id: prof!.company_id,
    };
    const { error } = editing
      ? await supabase.from("exam_locations").update(payload).eq("id", editing.id)
      : await supabase.from("exam_locations").insert(payload);
    setSaving(false);
    if (error) return toast.error("Erro", { description: error.message });
    toast.success(editing ? "Atualizado" : "Criado");
    onDone();
  };

  return (
    <DialogContent className="max-w-lg">
      <DialogHeader>
        <DialogTitle>{editing ? "Editar local" : "Novo local"}</DialogTitle>
      </DialogHeader>
      <div className="space-y-4">
        <div className="grid gap-1.5">
          <Label>Nome *</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Clínica Vida..." />
        </div>
        <div className="grid gap-1.5">
          <Label>Tipo</Label>
          <Select value={type} onValueChange={(v) => setType(v as LocationType)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="medico">Clínica Médica</SelectItem>
              <SelectItem value="psicotecnico">Psicotécnico</SelectItem>
              <SelectItem value="teorica">Sala Teórica</SelectItem>
              <SelectItem value="pratica">Local Prática</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1.5">
          <Label>Endereço</Label>
          <Input value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>
        <div className="grid gap-1.5">
          <Label>Telefone</Label>
          <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div className="grid gap-1.5">
          <Label>Observações</Label>
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
        </div>
        <div className="flex items-center gap-3">
          <Switch checked={active} onCheckedChange={setActive} />
          <Label>Ativo</Label>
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
