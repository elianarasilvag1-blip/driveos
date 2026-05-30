import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { ArrowLeft, Plus, Pencil, Loader2 } from "lucide-react";
import { DEFAULT_CONTRACT_TEMPLATE } from "@/lib/contracts/default-template";
import type { Database } from "@/integrations/supabase/types";

type Template = Database["public"]["Tables"]["contract_templates"]["Row"];

export const Route = createFileRoute("/_authenticated/contratos/templates")({
  component: TemplatesPage,
  head: () => ({ meta: [{ title: "Templates de contrato — DriveOS" }] }),
});

function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Template | null>(null);
  const [form, setForm] = useState({
    name: DEFAULT_CONTRACT_TEMPLATE.name,
    fixed_rules_md: DEFAULT_CONTRACT_TEMPLATE.fixed_rules_md,
    base_body_md: DEFAULT_CONTRACT_TEMPLATE.base_body_md,
    footer_md: DEFAULT_CONTRACT_TEMPLATE.footer_md,
  });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("contract_templates")
      .select("*")
      .order("name");
    setLoading(false);
    if (error) toast.error(error.message);
    else setTemplates(data ?? []);
  };

  useEffect(() => { load(); }, []);

  const resetForm = () => {
    setEditing(null);
    setForm({
      name: DEFAULT_CONTRACT_TEMPLATE.name,
      fixed_rules_md: DEFAULT_CONTRACT_TEMPLATE.fixed_rules_md,
      base_body_md: DEFAULT_CONTRACT_TEMPLATE.base_body_md,
      footer_md: DEFAULT_CONTRACT_TEMPLATE.footer_md,
    });
  };

  const onSave = async () => {
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    const { data: profile } = await supabase.from("profiles").select("company_id").eq("id", user!.id).single();

    if (editing) {
      const { error } = await supabase.from("contract_templates").update(form).eq("id", editing.id);
      setSaving(false);
      if (error) toast.error(error.message);
      else { toast.success("Template atualizado"); setOpen(false); resetForm(); load(); }
      return;
    }

    const { error } = await supabase.from("contract_templates").insert({
      ...form,
      company_id: profile!.company_id,
      created_by: user!.id,
    });
    setSaving(false);
    if (error) toast.error(error.message);
    else { toast.success("Template criado"); setOpen(false); resetForm(); load(); }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-6 py-8">
      <Link to="/contratos" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Contratos
      </Link>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Templates</h1>
          <p className="text-sm text-muted-foreground">Modelos base com regras fixas e corpo padrão.</p>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="h-4 w-4" /> Novo template</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? "Editar template" : "Novo template"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label>Nome</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Regras fixas (Markdown)</Label>
                <Textarea rows={4} className="font-mono text-xs" value={form.fixed_rules_md} onChange={(e) => setForm({ ...form, fixed_rules_md: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Corpo base (Markdown) — use {"{{aluno_nome}}"}, {"{{curso}}"}, etc.</Label>
                <Textarea rows={8} className="font-mono text-xs" value={form.base_body_md} onChange={(e) => setForm({ ...form, base_body_md: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Rodapé</Label>
                <Textarea rows={2} className="font-mono text-xs" value={form.footer_md} onChange={(e) => setForm({ ...form, footer_md: e.target.value })} />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={onSave} disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Salvar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-5 w-5 animate-spin" /></div>
        ) : (
          templates.map((t) => (
            <div key={t.id} className="flex items-center justify-between rounded-2xl border border-border bg-card/60 p-4">
              <div>
                <p className="font-medium">{t.name}</p>
                <p className="text-[11px] text-muted-foreground">
                  {t.active ? "Ativo" : "Inativo"} · Atualizado {new Date(t.updated_at).toLocaleDateString("pt-BR")}
                </p>
              </div>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => {
                  setEditing(t);
                  setForm({
                    name: t.name,
                    fixed_rules_md: t.fixed_rules_md,
                    base_body_md: t.base_body_md,
                    footer_md: t.footer_md,
                  });
                  setOpen(true);
                }}
              >
                <Pencil className="h-4 w-4" />
              </Button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
