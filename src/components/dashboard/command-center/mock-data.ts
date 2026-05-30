export const KPI_STATS = {
  totalStudents: { value: 1248, label: "ativos" },
  monthlyApprovals: { value: 156, label: "no mês" },
  approvalRate: { value: 92, label: "%", delta: 2.4, target: 85 },
  lessonsToday: { value: 42, label: "aulas" },
} as const;

export const EVOLUTION_CHART = [
  { month: "Jan", aprovados: 98, reprovacoes: 12, taxaAprovacao: 89.1, tempoMedio: 118 },
  { month: "Fev", aprovados: 112, reprovacoes: 14, taxaAprovacao: 88.9, tempoMedio: 115 },
  { month: "Mar", aprovados: 124, reprovacoes: 18, taxaAprovacao: 87.3, tempoMedio: 112 },
  { month: "Abr", aprovados: 131, reprovacoes: 15, taxaAprovacao: 89.7, tempoMedio: 110 },
  { month: "Mai", aprovados: 148, reprovacoes: 16, taxaAprovacao: 90.2, tempoMedio: 108 },
  { month: "Jun", aprovados: 156, reprovacoes: 14, taxaAprovacao: 91.8, tempoMedio: 105 },
];

export const TODAY_LESSONS = [
  { time: "08:00", student: "Ana Costa", instructor: "João Silva", vehicle: "HB20 · ABC-1234" },
  { time: "09:30", student: "Pedro Lima", instructor: "Maria Santos", vehicle: "Onix · DEF-5678" },
  { time: "11:00", student: "Julia Ferreira", instructor: "Ricardo Alves", vehicle: "Gol · GHI-9012" },
  { time: "14:00", student: "Carlos Mendes", instructor: "João Silva", vehicle: "HB20 · ABC-1234" },
  { time: "15:30", student: "Bruno Souza", instructor: "Fernanda Lima", vehicle: "Argo · JKL-3456" },
];

export const STUDENT_ACTIONS = [
  { name: "João", action: "precisa marcar prova", priority: "high" as const },
  { name: "Maria", action: "falta pagar taxa", priority: "medium" as const },
  { name: "Pedro", action: "apto exame", priority: "success" as const },
  { name: "Lucas", action: "sem aula há 12 dias", priority: "high" as const },
  { name: "Fernanda", action: "documento pendente", priority: "medium" as const },
];

export const JOURNEY_STAGES = [
  { id: "inscricao", label: "Inscrição", count: 86, alerts: 3 },
  { id: "medico", label: "Médico", count: 64, alerts: 5 },
  { id: "teorica", label: "Teórica", count: 142, alerts: 8 },
  { id: "pratica", label: "Prática", count: 318, alerts: 12 },
  { id: "prova", label: "Prova", count: 47, alerts: 6 },
  { id: "aprovados", label: "Aprovados", count: 591, alerts: 0 },
];

export const SYSTEM_ALERTS = [
  { id: "1", text: "12 alunos sem aula há mais de 10 dias", severity: "critical" as const },
  { id: "2", text: "8 alunos com taxa de prova pendente", severity: "warning" as const },
  { id: "3", text: "5 alunos aptos sem agendamento de exame", severity: "critical" as const },
  { id: "4", text: "Fila DETRAN com 3 vagas para esta semana", severity: "info" as const },
];

export type SearchResult = {
  id: string;
  name: string;
  subtitle: string;
  match: string;
};

export const SEARCH_INDEX: SearchResult[] = [
  { id: "1", name: "João Pedro Silva", subtitle: "(11) 98765-4321 · Cat B", match: "nome" },
  { id: "2", name: "Maria Oliveira", subtitle: "CPF ·••.456-00 · Cat A", match: "cpf" },
  { id: "3", name: "Pedro Costa", subtitle: "Rua das Flores, 120 · SP", match: "endereço" },
  { id: "4", name: "Ana Paula (cadastro errado)", subtitle: "Ana Paula Souza · correção", match: "nome errado" },
  { id: "5", name: "Carlos Mendes", subtitle: "(11) 91234-0000", match: "celular" },
];
