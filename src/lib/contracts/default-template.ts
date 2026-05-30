export const DEFAULT_CONTRACT_TEMPLATE = {
  name: "Contrato padrão — Prestação de serviços",
  fixed_rules_md: `## Regras gerais

- O aluno declara estar ciente das normas do CONTRAN e do Código de Trânsito Brasileiro.
- O pagamento deve ser realizado conforme o plano acordado; atrasos podem implicar suspensão das aulas.
- Cancelamentos devem seguir a política da autoescola e eventuais multas previstas em lei.
- A autoescola não se responsabiliza por documentos ou taxas de órgãos externos (Detran, clínicas, etc.).`,
  base_body_md: `## Contrato de prestação de serviços educacionais

**CONTRATANTE (ALUNO):** {{aluno_nome}} — CPF {{aluno_cpf}}

**CONTRATADA (AUTOESCOLA):** {{empresa_nome}} — CNPJ {{empresa_cnpj}}

**Objeto:** Prestação de serviços para obtenção da CNH categoria **{{curso}}**, incluindo aulas teóricas e práticas conforme pacote contratado.

**Valor do contrato:** {{valor}}

**Data:** {{data}}

---

### Cláusulas

1. As partes acordam o cumprimento do cronograma de aulas e exames conforme disponibilidade da CONTRATADA.
2. O aluno compromete-se a comparecer às aulas agendadas com antecedência mínima para remarcação.
3. Em caso de inadimplência, a CONTRATADA poderá suspender os serviços até a regularização.
4. O presente contrato é regido pelas leis brasileiras; foro da comarca da sede da CONTRATADA.

---

**Assinaturas**

Aluno: _________________________________

Autoescola: _________________________________`,
  footer_md: `Documento gerado pelo DriveOS. Este contrato possui validade mediante assinatura das partes.`,
};

export function fillTemplatePlaceholders(
  md: string,
  vars: Record<string, string>,
): string {
  return md.replace(/\{\{(\w+)\}\}/g, (_, key: string) => vars[key] ?? `{{${key}}}`);
}
