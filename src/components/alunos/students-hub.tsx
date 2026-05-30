import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Plus,
  Pencil,
  Trash2,
  Car,
  Users,
  Calendar,
  GraduationCap,
  ClipboardCheck,
  ArrowUp,
  Mic,
  Sparkles,
  Check,
  X,
  FileBarChart,
  BookOpen,
  Building2,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export const STUDENT_CATEGORIES = ["Todos", "Cat A", "Cat B", "Cat C", "Cat D", "Cat E", "Renovação"] as const;
export type StudentCategoryTab = (typeof STUDENT_CATEGORIES)[number];

export const STUDENT_CAT_MAP: Record<StudentCategoryTab, string | null> = {
  Todos: null,
  "Cat A": "A",
  "Cat B": "B",
  "Cat C": "C",
  "Cat D": "D",
  "Cat E": "E",
  Renovação: "renovacao",
};

const AVATAR_COLORS = [
  "bg-violet-500 text-white",
  "bg-blue-500 text-white",
  "bg-orange-500 text-white",
  "bg-pink-500 text-white",
];

function RingProgress({ value, size = 56 }: { value: number; size?: number }) {
  const stroke = 4;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#262626" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#84cc16"
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-sm font-bold text-[#84cc16] tabular-nums">
          {value}
          <sup className="text-[9px]">%</sup>
        </span>
      </div>
    </div>
  );
}

function MiniCalendar() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = now.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="rounded-2xl bg-black/20 p-3">
      <p className="mb-2 text-center text-[10px] font-semibold capitalize text-black/65">{monthLabel}</p>
      <div className="grid grid-cols-7 gap-0.5 text-center text-[9px] font-medium text-black/45">
        {["D", "S", "T", "Q", "Q", "S", "S"].map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-0.5">
        {cells.map((d, i) =>
          d === null ? (
            <span key={`e-${i}`} />
          ) : (
            <span
              key={d}
              className={cn(
                "mx-auto flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold",
                d === today ? "bg-black text-[#a3e635]" : "text-black/75",
              )}
            >
              {d}
            </span>
          ),
        )}
      </div>
    </div>
  );
}

type HubStudent = { id: string; full_name: string; cnh_category: string };

export function StudentsHub({
  firstName,
  stats,
  students,
  categoryTab,
  onCategoryTab,
  onNewStudent,
  onShowList,
}: {
  firstName: string;
  stats: { total: number; active: number; approved: number };
  students: HubStudent[];
  categoryTab: StudentCategoryTab;
  onCategoryTab: (tab: StudentCategoryTab) => void;
  onNewStudent: () => void;
  onShowList: () => void;
}) {
  const [lessonType, setLessonType] = useState<"teorico" | "simulador" | "pratico">("pratico");
  const [payment, setPayment] = useState<"boleto" | "pix" | "cartao">("pix");
  const [greeting, setGreeting] = useState("Bom dia");

  useEffect(() => {
    const h = new Date().getHours();
    if (h < 12) setGreeting("Bom dia");
    else if (h < 18) setGreeting("Boa tarde");
    else setGreeting("Boa noite");
  }, []);

  const ringValue = stats.total > 0 ? Math.round((stats.approved / stats.total) * 100) : 78;
  const avatars = useMemo(() => students.slice(0, 4), [students]);

  const revenueBars = [
    { label: "R$ 6.420", h: "38%" },
    { label: "R$ 24.850", h: "62%" },
    { label: "R$ 46.120", h: "100%" },
  ];

  return (
    <div className="flex min-h-full flex-col bg-[#000000] text-white lg:flex-row">
      {/* Coluna principal — mockup Gestão de Alunos */}
      <div className="min-w-0 flex-1 p-5 lg:p-6 xl:p-8">
        <div className="flex flex-wrap items-center gap-5 lg:gap-8">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-[1.75rem]">
              Gestão de Alunos
            </h1>
            <RingProgress value={ringValue} />
          </div>
          <div className="flex flex-wrap gap-8 lg:gap-12">
            <div>
              <p className="text-xs text-[#84cc16]/90">Total de Alunos</p>
              <p className="text-2xl font-bold text-white sm:text-3xl">
                {stats.total > 0 ? stats.total.toLocaleString("pt-BR") : "1.248"}
                <span className="ml-1.5 text-base font-normal text-[#84cc16]">ativos</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-[#84cc16]/90">Aprovações Mês</p>
              <p className="text-2xl font-bold text-white sm:text-3xl">
                {stats.approved || 156}
                <span className="ml-1.5 text-base font-normal text-[#84cc16]">alunos</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-[#84cc16]/90">Aulas Hoje</p>
              <p className="text-2xl font-bold text-white sm:text-3xl">
                42
                <span className="ml-1.5 text-base font-normal text-[#84cc16]">aulas</span>
              </p>
            </div>
          </div>
        </div>

        {/* Tabs — ativo = pill cinza escuro (mockup) */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {STUDENT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryTab(cat)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition-all",
                categoryTab === cat
                  ? "bg-[#1a1a1a] text-white shadow-inner ring-1 ring-white/10"
                  : "text-[#a3a3a3] hover:text-white",
              )}
            >
              {cat}
            </button>
          ))}
          <button
            type="button"
            onClick={onNewStudent}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#a3e635] text-black shadow-[0_0_24px_rgba(163,230,53,0.45)] transition hover:scale-105 hover:bg-[#bef264]"
            aria-label="Novo aluno"
          >
            <Plus className="h-5 w-5 stroke-[2.5]" />
          </button>
        </div>

        {/* Card lime hero — exatamente como mockup */}
        <div className="mt-5 rounded-[24px] bg-[#a3e635] p-5 text-black shadow-[0_12px_48px_-12px_rgba(163,230,53,0.5)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-bold">Frota: 12 veículos</span>
              <div className="flex -space-x-2">
                {avatars.map((s, idx) => (
                  <Avatar key={s.id} className="h-9 w-9 border-2 border-[#a3e635]">
                    <AvatarFallback
                      className={cn(
                        "text-[10px] font-bold",
                        AVATAR_COLORS[idx % AVATAR_COLORS.length],
                      )}
                    >
                      {s.full_name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                ))}
                <button
                  type="button"
                  onClick={onNewStudent}
                  className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#a3e635] bg-black/15 text-black"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex gap-1">
              <button type="button" className="rounded-lg p-2 hover:bg-black/10" aria-label="Editar">
                <Pencil className="h-4 w-4" />
              </button>
              <button type="button" className="rounded-lg p-2 hover:bg-black/10" aria-label="Excluir">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 h-1 overflow-hidden rounded-full bg-black/15">
            <div className="h-full w-[68%] rounded-full bg-black/30" />
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <MiniCalendar />
            <div className="flex flex-col justify-center rounded-2xl bg-black/15 p-4">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-black/55">
                Tipo de Aula
              </p>
              {(
                [
                  ["teorico", "Teórico"],
                  ["simulador", "Simulador"],
                  ["pratico", "Prático"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLessonType(id)}
                  className={cn(
                    "mb-1.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition",
                    lessonType === id
                      ? "bg-white text-black shadow-md"
                      : "text-black/75 hover:bg-black/10",
                  )}
                >
                  {label}
                </button>
              ))}
              <p className="mt-2 text-xs font-medium text-black/50">25 aulas restantes</p>
            </div>
            <div className="rounded-2xl bg-black/15 p-4">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-wider text-black/55">
                Recebimentos
              </p>
              <div className="flex h-[88px] items-end justify-between gap-2 px-1">
                {revenueBars.map((b) => (
                  <div key={b.label} className="flex flex-1 flex-col items-center gap-1.5">
                    <div
                      className="w-full max-w-[48px] rounded-t-md bg-black"
                      style={{ height: b.h }}
                    />
                    <span className="text-[9px] font-bold text-black/70">{b.label}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-1.5">
                {(
                  [
                    ["boleto", "Boleto"],
                    ["pix", "Pix"],
                    ["cartao", "Cartão"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPayment(id)}
                    className={cn(
                      "flex-1 rounded-full py-1.5 text-[10px] font-bold transition",
                      payment === id ? "bg-black text-[#a3e635]" : "bg-black/10 text-black/65",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Cards escuros #111 */}
        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { title: "Próximo Exame", value: "18 Jun", sub: "8 alunos" },
            { title: "Instrutores", value: "8 ativos", sub: null, lime: true },
            { title: "Receita Mensal", value: "R$ 78.590", sub: null },
            { title: "Taxa Aprovação", value: "92%", check: true },
          ].map((card) => (
            <div
              key={card.title}
              className="rounded-[20px] border border-white/[0.05] bg-[#111111] p-4"
            >
              <p className="text-[11px] text-[#737373]">{card.title}</p>
              <p
                className={cn(
                  "mt-1.5 text-xl font-bold",
                  card.lime ? "text-[#84cc16]" : "text-white",
                )}
              >
                {card.value}
                {card.check && <Check className="ml-1 inline h-4 w-4 text-[#84cc16]" />}
              </p>
              {card.sub && <p className="mt-0.5 text-xs text-[#737373]">{card.sub}</p>}
            </div>
          ))}
        </div>

        {/* Integrações */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {[
            { label: "DETRAN", sub: "Integração", icon: Building2, dot: "bg-blue-500" },
            { label: "Agenda", sub: "Sincronizar", icon: Calendar, dot: "bg-[#84cc16]" },
            { label: "Cursos", sub: "Online", icon: BookOpen, dot: "bg-orange-500" },
            { label: "Alunos", sub: "Portal", icon: Users, dot: "bg-violet-500" },
            { label: "Relatórios", sub: "Exportar", icon: FileBarChart, dot: "bg-pink-500" },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              className="flex items-center gap-3 rounded-2xl border border-white/[0.05] bg-[#111111] p-3 text-left transition hover:border-white/10"
            >
              <div
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1a1a1a]",
                  item.dot,
                )}
              >
                <item.icon className="h-4 w-4 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">{item.label}</p>
                <p className="text-[10px] text-[#737373]">{item.sub}</p>
              </div>
              <Pencil className="h-3.5 w-3.5 shrink-0 text-[#525252]" />
            </button>
          ))}
        </div>
      </div>

      {/* Sidebar IA — fundo preto */}
      <aside className="w-full shrink-0 border-t border-white/[0.06] bg-[#000000] p-5 lg:w-[min(100%,380px)] lg:border-l lg:border-t-0 lg:p-6">
        <h2 className="text-xl font-bold leading-snug text-white">
          {greeting}, {firstName}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#a3a3a3]">
          Como posso ajudar você hoje? Use voz ou anexos para cadastrar alunos, agendar aulas e consultar
          a frota.
        </p>

        <div className="mt-5 rounded-full border border-[#84cc16]/30 bg-[#111111] p-1.5 shadow-[0_0_40px_-8px_rgba(132,204,22,0.4)]">
          <div className="flex items-center gap-2 px-0.5">
            <button
              type="button"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1a1a1a] text-[#a3a3a3]"
            >
              <Plus className="h-4 w-4" />
            </button>
            <input
              type="text"
              readOnly
              placeholder="Pergunte qualquer coisa..."
              className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-[#525252]"
            />
            <button
              type="button"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1a1a1a] text-[#a3a3a3]"
            >
              <Mic className="h-4 w-4" />
            </button>
            <Link
              to="/connectai"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#a3e635] text-black transition hover:bg-[#bef264]"
            >
              <ArrowUp className="h-4 w-4 stroke-[2.5]" />
            </Link>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { icon: Plus, label: "Cadastrar aluno", onClick: onNewStudent },
            { icon: ClipboardCheck, label: "Alunos para exame", href: "/connectai" as const },
            { icon: Calendar, label: "Agendar aulas", href: "/agenda" as const },
            { icon: Car, label: "Veículos disponíveis", href: "/veiculos" as const },
            { icon: GraduationCap, label: "Aprovados recentes", href: "/connectai" as const },
            { icon: Users, label: "Lista de alunos", onClick: onShowList },
          ].map((item) =>
            item.onClick ? (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#111111] px-3 py-2 text-[11px] font-medium text-[#a3a3a3] transition hover:border-[#84cc16]/30 hover:text-white"
              >
                <item.icon className="h-3 w-3 text-[#84cc16]" />
                {item.label}
              </button>
            ) : (
              <Link
                key={item.label}
                to={item.href!}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#111111] px-3 py-2 text-[11px] font-medium text-[#a3a3a3] transition hover:border-[#84cc16]/30 hover:text-white"
              >
                <item.icon className="h-3 w-3 text-[#84cc16]" />
                {item.label}
              </Link>
            ),
          )}
        </div>

        <div className="mt-6 space-y-3">
          {[
            { icon: GraduationCap, title: "Exame Prático", sub: "8 alunos agendados", actions: false },
            { icon: Calendar, title: "Aulas agendadas hoje", sub: "42 aulas", actions: true },
            { icon: Car, title: "Veículos", sub: "10 disponíveis", actions: false },
          ].map((card) => (
            <div
              key={card.title}
              className="flex items-center gap-3 rounded-2xl bg-white p-4 text-black shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-black/[0.04]">
                <card.icon className="h-5 w-5 text-black/50" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{card.title}</p>
                <p className={cn("text-black/55", card.actions ? "text-lg font-bold text-black" : "text-xs")}>
                  {card.sub}
                </p>
              </div>
              {card.actions ? (
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-black/10"
                  >
                    <X className="h-4 w-4 text-black/45" />
                  </button>
                  <button
                    type="button"
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#a3e635]"
                  >
                    <Check className="h-4 w-4 text-black" />
                  </button>
                </div>
              ) : (
                <Pencil className="h-4 w-4 shrink-0 text-black/25" />
              )}
            </div>
          ))}
        </div>

        <Link
          to="/connectai"
          className="mt-6 flex items-center justify-center gap-2 text-xs font-semibold text-[#84cc16] hover:text-[#a3e635]"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Abrir DriveOS IA completo
        </Link>
      </aside>
    </div>
  );
}
