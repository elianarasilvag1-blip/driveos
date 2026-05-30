// Motor de elegibilidade da jornada do aluno
export type ExamType = "medico" | "psicotecnico" | "teorica" | "pratica";
export type ExamResult = "agendado" | "aprovado" | "reprovado" | "remarcado" | "faltou" | "cancelado";

export type StudentExamRow = {
  id: string;
  exam_type: ExamType;
  result: ExamResult;
  scheduled_at: string;
  completed_at: string | null;
  score: number | null;
  attempt_number: number;
};

export type TransactionLite = {
  status: string;
  type: string;
  due_date: string;
};

export type JourneyStep = {
  key: "matricula" | "medico" | "psicotecnico" | "teorica" | "pratica" | "habilitado";
  label: string;
  status: "pendente" | "agendado" | "concluido" | "reprovado";
  date?: string | null;
  attempts?: number;
};

export const EXAM_LABEL: Record<ExamType, string> = {
  medico: "Exame Médico",
  psicotecnico: "Psicotécnico",
  teorica: "Prova Teórica",
  pratica: "Prova Prática",
};

export const RESULT_LABEL: Record<ExamResult, string> = {
  agendado: "Agendado",
  aprovado: "Aprovado",
  reprovado: "Reprovado",
  remarcado: "Remarcado",
  faltou: "Faltou",
  cancelado: "Cancelado",
};

export const RESULT_COLOR: Record<ExamResult, string> = {
  agendado: "bg-sky-500/15 text-sky-600 border-sky-500/30",
  aprovado: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30",
  reprovado: "bg-rose-500/15 text-rose-600 border-rose-500/30",
  remarcado: "bg-amber-500/15 text-amber-600 border-amber-500/30",
  faltou: "bg-zinc-500/15 text-zinc-600 border-zinc-500/30",
  cancelado: "bg-zinc-500/15 text-zinc-500 border-zinc-500/30",
};

function latest(exams: StudentExamRow[], type: ExamType): StudentExamRow | undefined {
  return exams
    .filter((e) => e.exam_type === type)
    .sort((a, b) => +new Date(b.scheduled_at) - +new Date(a.scheduled_at))[0];
}

function isApproved(exams: StudentExamRow[], type: ExamType): boolean {
  return exams.some((e) => e.exam_type === type && e.result === "aprovado");
}

export function buildJourney(
  studentStatus: string | null,
  exams: StudentExamRow[],
): JourneyStep[] {
  const matricula: JourneyStep = {
    key: "matricula",
    label: "Matrícula",
    status: studentStatus && studentStatus !== "lead" ? "concluido" : "pendente",
  };

  const buildStep = (key: ExamType, label: string): JourneyStep => {
    const last = latest(exams, key);
    const approved = isApproved(exams, key);
    return {
      key,
      label,
      status: approved
        ? "concluido"
        : last?.result === "reprovado"
          ? "reprovado"
          : last?.result === "agendado"
            ? "agendado"
            : "pendente",
      date: last?.scheduled_at,
      attempts: exams.filter((e) => e.exam_type === key).length,
    };
  };

  const habilitado: JourneyStep = {
    key: "habilitado",
    label: "Habilitado",
    status:
      isApproved(exams, "medico") &&
      isApproved(exams, "teorica") &&
      isApproved(exams, "pratica")
        ? "concluido"
        : "pendente",
  };

  return [
    matricula,
    buildStep("medico", "Médico"),
    buildStep("psicotecnico", "Psicotécnico"),
    buildStep("teorica", "Teórica"),
    buildStep("pratica", "Prática"),
    habilitado,
  ];
}

export type EligibilityCheck = {
  apto: boolean;
  reasons: string[];
  warnings: string[];
};

/**
 * Verifica se aluno está apto para um determinado exame.
 * Regras:
 *  - Teórica exige médico aprovado
 *  - Prática exige teórica aprovada
 *  - Inadimplência (transação vencida) gera warning
 */
export function checkEligibility(
  examType: ExamType,
  exams: StudentExamRow[],
  transactions: TransactionLite[] = [],
  studentStatus: string | null = null,
): EligibilityCheck {
  const reasons: string[] = [];
  const warnings: string[] = [];

  if (!studentStatus || studentStatus === "lead") {
    reasons.push("Aluno ainda não matriculado");
  }

  if (examType === "teorica" && !isApproved(exams, "medico")) {
    reasons.push("Exame médico não aprovado");
  }
  if (examType === "pratica") {
    if (!isApproved(exams, "medico")) reasons.push("Exame médico não aprovado");
    if (!isApproved(exams, "teorica")) reasons.push("Prova teórica não aprovada");
  }

  const today = new Date().toISOString().slice(0, 10);
  const overdue = transactions.filter(
    (t) => t.type === "receita" && t.status !== "pago" && t.due_date < today,
  );
  if (overdue.length > 0) {
    warnings.push(`${overdue.length} pagamento(s) em atraso`);
  }

  return { apto: reasons.length === 0, reasons, warnings };
}
