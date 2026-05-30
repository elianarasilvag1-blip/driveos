import { createFileRoute } from "@tanstack/react-router";
import { generateText } from "ai";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";
import { fillTemplatePlaceholders } from "@/lib/contracts/default-template";
import type { Database } from "@/integrations/supabase/types";

const bodySchema = z.object({
  studentId: z.string().uuid(),
  templateId: z.string().uuid(),
  freeText: z.string().optional().default(""),
});

function formatBrl(value: number | null | undefined) {
  if (value == null) return "A combinar";
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

function formatDatePt(iso?: string | null) {
  const d = iso ? new Date(iso) : new Date();
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
}

export const Route = createFileRoute("/api/contracts/generate")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const auth = request.headers.get("authorization");
        if (!auth) return new Response("Unauthorized", { status: 401 });

        const supabase = createClient<Database>(
          process.env.SUPABASE_URL!,
          process.env.SUPABASE_PUBLISHABLE_KEY!,
          { global: { headers: { Authorization: auth } } },
        );

        const { data: userData, error: userErr } = await supabase.auth.getUser();
        if (userErr || !userData.user) return new Response("Unauthorized", { status: 401 });

        const parsed = bodySchema.safeParse(await request.json());
        if (!parsed.success) {
          return new Response(JSON.stringify({ error: parsed.error.message }), {
            status: 400,
            headers: { "content-type": "application/json" },
          });
        }

        const { studentId, templateId, freeText } = parsed.data;

        const { data: profile } = await supabase
          .from("profiles")
          .select("company_id, full_name")
          .eq("id", userData.user.id)
          .single();
        if (!profile?.company_id) return new Response("No company", { status: 400 });

        const [{ data: company }, { data: student }, { data: template }] = await Promise.all([
          supabase
            .from("companies")
            .select("name, cnpj, address, logo_url, email, whatsapp")
            .eq("id", profile.company_id)
            .single(),
          supabase
            .from("students")
            .select("id, full_name, cpf, cnh_category, contract_value, enrollment_date, phone, email, address, city, state")
            .eq("id", studentId)
            .single(),
          supabase
            .from("contract_templates")
            .select("*")
            .eq("id", templateId)
            .single(),
        ]);

        if (!company || !student || !template) {
          return new Response(JSON.stringify({ error: "Dados não encontrados" }), {
            status: 404,
            headers: { "content-type": "application/json" },
          });
        }

        const placeholders = fillTemplatePlaceholders(
          `${template.fixed_rules_md}\n\n${template.base_body_md}\n\n${template.footer_md}`,
          {
            aluno_nome: student.full_name,
            aluno_cpf: student.cpf ?? "_________________",
            curso: student.cnh_category,
            valor: formatBrl(student.contract_value),
            data: formatDatePt(student.enrollment_date),
            empresa_nome: company.name,
            empresa_cnpj: company.cnpj ?? "_________________",
            empresa_endereco: company.address ?? "",
          },
        );

        const key = process.env.LOVABLE_API_KEY;
        if (!key) return new Response("Missing LOVABLE_API_KEY", { status: 500 });
        const gateway = createLovableAiGatewayProvider(key);

        const { text } = await generateText({
          model: gateway("google/gemini-2.5-flash"),
          system: `Você é um assistente jurídico especializado em contratos de autoescola no Brasil.
Gere um contrato profissional em Markdown (pt-BR), formal, organizado em seções numeradas.
Inclua cláusulas obrigatórias: objeto, obrigações das partes, pagamento, cancelamento, foro, assinaturas.
Não invente CPF/CNPJ — use exatamente os dados fornecidos.
Mantenha o branding da autoescola no cabeçalho.`,
          prompt: `Dados da autoescola:
- Nome: ${company.name}
- CNPJ: ${company.cnpj ?? "não informado"}
- Endereço: ${company.address ?? "não informado"}

Dados do aluno:
- Nome: ${student.full_name}
- CPF: ${student.cpf ?? "não informado"}
- Categoria CNH: ${student.cnh_category}
- Valor: ${formatBrl(student.contract_value)}
- Data: ${formatDatePt(student.enrollment_date)}

Modelo base (use como estrutura, pode melhorar redação):
${placeholders}

${freeText.trim() ? `Instruções adicionais do gestor:\n${freeText.trim()}` : ""}

Gere o contrato completo em Markdown. Inclua título, partes, cláusulas e bloco de assinaturas.`,
        });

        return new Response(JSON.stringify({ markdown: text.trim() }), {
          headers: { "content-type": "application/json" },
        });
      },
    },
  },
});
