import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  ArrowLeft, Sparkles, Loader2, FileDown, Printer, Save,
} from "lucide-react";
import { ContractMarkdownPreview } from "@/components/contracts/contract-markdown-preview";
import { ensureDefaultContractTemplate } from "@/lib/contracts/ensure-template";
import { uploadContractPdf } from "@/lib/contracts/storage";
import { downloadContractPdf, type ContractPdfMeta } from "@/lib/contracts/pdf";
import type { Database } from "@/integrations/supabase/types";

type Student = Pick<
  Database["public"]["Tables"]["students"]["Row"],
  "id" | "full_name" | "cpf" | "cnh_category" | "contract_value"
>;
type Template = Pick<Database["public"]["Tables"]["contract_templates"]["Row"], "id" | "name">;

export const Route = createFileRoute("/_authenticated/contratos/novo")({
  validateSearch: (s: Record<string, unknown>) => ({
    studentId: typeof s.studentId === "string" ? s.studentId : undefined,
  }),
  component: NovoContratoPage,
  head: () => ({ meta: [{ title: "Novo contrato — DriveOS" }] }),
});

function NovoContratoPage() {
  const { studentId: prefillStudentId } = Route.useSearch();
  const navigate = useNavigate();

  const [students, setStudents] = useState<Student[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [studentId, setStudentId] = useState(prefillStudentId ?? "");
  const [templateId, setTemplateId] = useState("");
  const [freeText, setFreeText] = useState("");
  const [generatedMd, setGeneratedMd] = useState("");
  const [editMd, setEditMd] = useState("");
  const [editing, setEditing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [companyMeta, setCompanyMeta] = useState<ContractPdfMeta | null>(null);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: profile } = await supabase.from("profiles").select("company_id").eq("id", user.id).single();
      if (!profile) return;
      setCompanyId(profile.company_id);
      await ensureDefaultContractTemplate(supabase, profile.company_id, user.id);

      const [{ data: studs }, { data: temps }, { data: company }] = await Promise.all([
        supabase.from("students").select("id, full_name, cpf, cnh_category, contract_value").order("full_name"),
        supabase.from("contract_templates").select("id, name").eq("active", true).order("name"),
        supabase.from("companies").select("name, cnpj, address").eq("id", profile.company_id).single(),
      ]);
      setStudents((studs ?? []) as Student[]);
      setTemplates((temps ?? []) as Template[]);
      if (temps?.[0]) setTemplateId(temps[0].id);
      if (prefillStudentId) setStudentId(prefillStudentId);
      if (company) {
        setCompanyMeta({
          companyName: company.name,
          companyCnpj: company.cnpj,
          companyAddress: company.address,
          contractNumber: 0,
          studentName: "",
        });
      }
    })();
  }, [prefillStudentId]);

  const selectedStudent = students.find((s) => s.id === studentId);

  const onGenerate = async () => {
    if (!studentId || !templateId) {
      toast.error("Selecione aluno e template");
      return;
    }
    setGenerating(true);
    const { data: { session } } = await supabase.auth.getSession();
    const token = session?.access_token;
    if (!token) { setGenerating(false); toast.error("Sessão expirada"); return; }

    try {
      const res = await fetch("/api/contracts/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ studentId, templateId, freeText }),
      });
      if (!res.ok) {
        const err = await res.text();
        throw new Error(err || "Falha na geração");
      }
      const { markdown } = (await res.json()) as { markdown: string };
      setGeneratedMd(markdown);
      setEditMd(markdown);
      setEditing(false);
      toast.success("Contrato gerado com IA");
    } catch (e) {
      toast.error("Erro ao gerar contrato", {
        description: e instanceof Error ? e.message : undefined,
      });
    } finally {
      setGenerating(false);
    }
  };

  const saveContract = async (finalizePdf: boolean) => {
    if (!companyId || !studentId || !generatedMd && !editMd) {
      toast.error("Gere o contrato antes de salvar");
      return;
    }
    const md = editing ? editMd : generatedMd;
    setSaving(true);

    const { data: num, error: numErr } = await supabase.rpc("allocate_contract_number", {
      p_company_id: companyId,
    });
    if (numErr || num == null) {
      setSaving(false);
      toast.error("Erro ao numerar contrato", { description: numErr?.message });
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    const { data: row, error } = await supabase
      .from("contracts")
      .insert({
        company_id: companyId,
        student_id: studentId,
        template_id: templateId || null,
        contract_number: num,
        input_free_text: freeText,
        generated_md: md,
        status: finalizePdf ? "draft" : "draft",
        created_by: user?.id ?? null,
      })
      .select("id")
      .single();

    if (error || !row) {
      setSaving(false);
      toast.error("Erro ao salvar", { description: error?.message });
      return;
    }

    if (finalizePdf && companyMeta && selectedStudent) {
      try {
        const meta: ContractPdfMeta = {
          ...companyMeta,
          contractNumber: num,
          studentName: selectedStudent.full_name,
        };
        await uploadContractPdf(companyId, row.id, num, meta, md);
        toast.success("Contrato salvo e PDF gerado");
      } catch (e) {
        toast.error("Contrato salvo, mas falha no PDF", {
          description: e instanceof Error ? e.message : undefined,
        });
      }
    } else {
      toast.success("Contrato salvo como rascunho");
    }

    setSaving(false);
    navigate({ to: "/contratos/$contractId", params: { contractId: row.id } });
  };

  const onPrint = () => {
    const md = editing ? editMd : generatedMd;
    if (!md) return;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<pre style="font-family:system-ui;padding:40px;white-space:pre-wrap">${md.replace(/</g, "&lt;")}</pre>`);
    w.document.close();
    w.print();
  };

  const md = editing ? editMd : generatedMd;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-6 py-8">
      <Link to="/contratos" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Voltar
      </Link>

      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Criar contrato</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Selecione o aluno, descreva o que deseja e a IA gera um contrato profissional.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass space-y-5 rounded-2xl border border-border/60 p-6 shadow-lg">
          <div className="space-y-2">
            <Label>Aluno</Label>
            <Select value={studentId} onValueChange={setStudentId}>
              <SelectTrigger className="h-11 bg-surface/60"><SelectValue placeholder="Selecione o aluno" /></SelectTrigger>
              <SelectContent>
                {students.map((s) => (
                  <SelectItem key={s.id} value={s.id}>{s.full_name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Template</Label>
            <Select value={templateId} onValueChange={setTemplateId}>
              <SelectTrigger className="h-11 bg-surface/60"><SelectValue placeholder="Modelo" /></SelectTrigger>
              <SelectContent>
                {templates.map((t) => (
                  <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Escreva o que você quer no contrato</Label>
            <Textarea
              rows={5}
              placeholder="Ex.: pagamento parcelado, regras de cancelamento, multa por falta…"
              className="bg-surface/60 resize-none"
              value={freeText}
              onChange={(e) => setFreeText(e.target.value)}
            />
          </div>

          <Button
            type="button"
            disabled={generating}
            onClick={onGenerate}
            className="h-11 w-full gap-2 bg-gradient-primary text-primary-foreground glow-primary"
          >
            {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Gerar com IA
          </Button>
        </div>

        <div className="space-y-4">
          {md ? (
            <>
              {editing ? (
                <Textarea
                  className="min-h-[420px] font-mono text-[12px] bg-card/80"
                  value={editMd}
                  onChange={(e) => setEditMd(e.target.value)}
                />
              ) : (
                <ContractMarkdownPreview markdown={md} />
              )}

              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => setEditing((v) => !v)}>
                  {editing ? "Ver preview" : "Editar"}
                </Button>
                <Button variant="outline" size="sm" className="gap-1.5" onClick={onPrint}>
                  <Printer className="h-3.5 w-3.5" /> Imprimir
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  disabled={!companyMeta || !selectedStudent}
                  onClick={() => {
                    if (!companyMeta || !selectedStudent) return;
                    downloadContractPdf(
                      { ...companyMeta, contractNumber: 0, studentName: selectedStudent.full_name },
                      md,
                      `contrato-${selectedStudent.full_name.replace(/\s+/g, "-")}`,
                    );
                  }}
                >
                  <FileDown className="h-3.5 w-3.5" /> Baixar PDF
                </Button>
                <Button size="sm" variant="secondary" className="gap-1.5" disabled={saving} onClick={() => saveContract(false)}>
                  {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                  Salvar rascunho
                </Button>
                <Button size="sm" className="gap-1.5 bg-gradient-primary text-primary-foreground" disabled={saving} onClick={() => saveContract(true)}>
                  {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileDown className="h-3.5 w-3.5" />}
                  Gerar PDF e salvar
                </Button>
              </div>
            </>
          ) : (
            <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-dashed border-border bg-card/40 p-8 text-center text-sm text-muted-foreground">
              O preview do contrato aparecerá aqui após gerar com IA.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
