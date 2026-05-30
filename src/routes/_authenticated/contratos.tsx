import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  FileSignature, Plus, Search, Loader2, Eye, FileText, Settings2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ensureDefaultContractTemplate } from "@/lib/contracts/ensure-template";
import type { Database } from "@/integrations/supabase/types";

type ContractRow = Database["public"]["Tables"]["contracts"]["Row"] & {
  students: { full_name: string } | null;
  contract_templates: { name: string } | null;
};

const STATUS_LABEL: Record<string, { label: string; tone: string }> = {
  draft: { label: "Rascunho", tone: "bg-muted text-muted-foreground" },
  final: { label: "Finalizado", tone: "bg-primary/15 text-primary border-primary/30" },
  void: { label: "Anulado", tone: "bg-destructive/15 text-destructive" },
};

export const Route = createFileRoute("/_authenticated/contratos")({
  component: ContratosPage,
  head: () => ({ meta: [{ title: "Contratos — DriveOS" }] }),
});

function ContratosPage() {
  const [contracts, setContracts] = useState<ContractRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const load = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }
    const { data: profile } = await supabase.from("profiles").select("company_id").eq("id", user.id).single();
    if (profile?.company_id) {
      await ensureDefaultContractTemplate(supabase, profile.company_id, user.id);
    }

    const { data, error } = await supabase
      .from("contracts")
      .select("*, students(full_name), contract_templates(name)")
      .order("created_at", { ascending: false });

    setLoading(false);
    if (error) { toast.error("Erro ao carregar contratos", { description: error.message }); return; }
    setContracts((data ?? []) as ContractRow[]);
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return contracts;
    return contracts.filter((c) =>
      c.students?.full_name?.toLowerCase().includes(q) ||
      String(c.contract_number).includes(q) ||
      c.contract_templates?.name?.toLowerCase().includes(q),
    );
  }, [contracts, search]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/12 text-primary glow-primary">
            <FileSignature className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Contratos</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Modelos, histórico e geração profissional com IA.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild className="gap-2 border-border-strong">
            <Link to="/contratos/templates"><Settings2 className="h-4 w-4" /> Templates</Link>
          </Button>
          <Button asChild className="gap-2 bg-gradient-primary text-primary-foreground glow-primary">
            <Link to="/contratos/novo" search={{ studentId: undefined }}><Plus className="h-4 w-4" /> Criar contrato</Link>
          </Button>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar por aluno ou número…"
          className="pl-9 bg-card/60"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card/60 backdrop-blur">
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <FileSignature className="h-10 w-10 text-muted-foreground/50" />
            <p className="font-medium">Nenhum contrato ainda</p>
            <Button asChild><Link to="/contratos/novo" search={{ studentId: undefined }}>Criar primeiro contrato</Link></Button>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filtered.map((c) => {
              const st = STATUS_LABEL[c.status] ?? STATUS_LABEL.draft;
              return (
                <div key={c.id} className="flex flex-wrap items-center gap-4 px-5 py-4 hover:bg-surface-elevated/40 transition-colors">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">#{String(c.contract_number).padStart(4, "0")}</span>
                      <Badge variant="outline" className={cn("text-[10px]", st.tone)}>{st.label}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {c.students?.full_name ?? "—"} · {c.contract_templates?.name ?? "Sem template"}
                    </p>
                    <p className="text-[11px] text-muted-foreground/80">
                      {new Date(c.created_at).toLocaleString("pt-BR")}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" asChild className="gap-1.5">
                      <Link to="/contratos/$contractId" params={{ contractId: c.id }}>
                        <Eye className="h-3.5 w-3.5" /> Ver
                      </Link>
                    </Button>
                    {c.pdf_url && (
                      <Button size="sm" variant="ghost" asChild>
                        <a href={c.pdf_url} target="_blank" rel="noreferrer">
                          <FileText className="h-3.5 w-3.5" /> PDF
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
