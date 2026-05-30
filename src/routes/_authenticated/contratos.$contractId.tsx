import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { ArrowLeft, Loader2, FileDown, Printer, Save } from "lucide-react";
import { ContractMarkdownPreview } from "@/components/contracts/contract-markdown-preview";
import { uploadContractPdf } from "@/lib/contracts/storage";
import { downloadContractPdf, type ContractPdfMeta } from "@/lib/contracts/pdf";

export const Route = createFileRoute("/_authenticated/contratos/$contractId")({
  component: ContratoDetailPage,
  head: () => ({ meta: [{ title: "Contrato — DriveOS" }] }),
});

function ContratoDetailPage() {
  const { contractId } = Route.useParams();
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [md, setMd] = useState("");
  const [meta, setMeta] = useState<{
    number: number;
    studentName: string;
    companyId: string;
    pdfUrl: string | null;
    company: ContractPdfMeta;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("contracts")
      .select("*, students(full_name)")
      .eq("id", contractId)
      .single();

    setLoading(false);
    if (error || !data) {
      toast.error("Contrato não encontrado");
      return;
    }

    const { data: company } = await supabase
      .from("companies")
      .select("name, cnpj, address")
      .eq("id", data.company_id)
      .single();

    const student = data.students as { full_name: string } | null;

    setMd(data.generated_md);
    setMeta({
      number: data.contract_number,
      studentName: student?.full_name ?? "Aluno",
      companyId: data.company_id,
      pdfUrl: data.pdf_url,
      company: {
        companyName: company?.name ?? "Autoescola",
        companyCnpj: company?.cnpj,
        companyAddress: company?.address,
        contractNumber: data.contract_number,
        studentName: student?.full_name ?? "Aluno",
      },
    });
  };

  useEffect(() => { load(); }, [contractId]);

  const onSave = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("contracts")
      .update({ generated_md: md })
      .eq("id", contractId);
    setSaving(false);
    if (error) toast.error("Erro ao salvar", { description: error.message });
    else toast.success("Contrato atualizado");
    setEditing(false);
  };

  const onGeneratePdf = async () => {
    if (!meta) return;
    setSaving(true);
    try {
      await uploadContractPdf(meta.companyId, contractId, meta.number, meta.company, md);
      toast.success("PDF gerado");
      load();
    } catch (e) {
      toast.error("Erro ao gerar PDF", { description: e instanceof Error ? e.message : undefined });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
      </div>
    );
  }

  if (!meta) return null;

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-6 py-8">
      <Link to="/contratos" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Contratos
      </Link>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">
            Contrato #{String(meta.number).padStart(4, "0")}
          </h1>
          <p className="text-sm text-muted-foreground">{meta.studentName}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setEditing((v) => !v)}>
            {editing ? "Preview" : "Editar"}
          </Button>
          {meta.pdfUrl && (
            <Button variant="outline" size="sm" asChild>
              <a href={meta.pdfUrl} target="_blank" rel="noreferrer">Abrir PDF</a>
            </Button>
          )}
          <Button size="sm" variant="secondary" className="gap-1.5" disabled={saving} onClick={onSave}>
            <Save className="h-3.5 w-3.5" /> Salvar texto
          </Button>
          <Button size="sm" className="gap-1.5 bg-gradient-primary text-primary-foreground" disabled={saving} onClick={onGeneratePdf}>
            <FileDown className="h-3.5 w-3.5" /> Gerar PDF
          </Button>
        </div>
      </div>

      {editing ? (
        <Textarea className="min-h-[480px] font-mono text-[12px]" value={md} onChange={(e) => setMd(e.target.value)} />
      ) : (
        <ContractMarkdownPreview markdown={md} />
      )}

      <div className="flex gap-2">
        <Button variant="outline" size="sm" className="gap-1.5" onClick={() => {
          const w = window.open("", "_blank");
          if (!w) return;
          w.document.write(`<pre style="font-family:system-ui;padding:40px;white-space:pre-wrap">${md.replace(/</g, "&lt;")}</pre>`);
          w.document.close();
          w.print();
        }}>
          <Printer className="h-3.5 w-3.5" /> Imprimir
        </Button>
        <Button variant="outline" size="sm" className="gap-1.5" onClick={() => downloadContractPdf(meta.company, md, `contrato-${meta.number}`)}>
          <FileDown className="h-3.5 w-3.5" /> Baixar PDF
        </Button>
      </div>
    </div>
  );
}
