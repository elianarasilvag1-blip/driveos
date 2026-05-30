/**
 * Port fiel de .ref-dashboard/app/page.tsx (sistema-de-gestao-autoescola)
 */
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Plus,
  Pencil,
  Check,
  X,
  Car,
  Users,
  GraduationCap,
  Calendar,
  FileText,
  Mic,
  ArrowUp,
  ClipboardList,
  BookOpen,
  Trophy,
} from "lucide-react";
import { cn } from "@/lib/utils";

function CircularProgress({ value, size = 72 }: { value: number; size?: number }) {
  const strokeWidth = 5;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90 transform">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#262626"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#84cc16"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-base font-bold text-[#84cc16]">
          {value}
          <sup className="text-[10px]">%</sup>
        </span>
      </div>
    </div>
  );
}

type GestaoAlunosDashboardProps = {
  userName?: string;
};

export function GestaoAlunosDashboard({ userName = "Administrador" }: GestaoAlunosDashboardProps) {
  const [activeFilter, setActiveFilter] = useState("Cat B");
  const [activePlan, setActivePlan] = useState("Prático");
  const [activePayment, setActivePayment] = useState("Pix");
  const [selectedDay, setSelectedDay] = useState(18);

  const filters = ["Todos", "Cat A", "Cat B", "Cat C", "Cat D", "Cat E", "Renovação"];
  const plans = ["Teórico", "Simulador", "Prático"];
  const paymentMethods = ["Boleto", "Pix", "Cartão"];

  const instructors = [
    { initials: "JS", color: "bg-orange-400", name: "João Silva" },
    { initials: "MS", color: "bg-pink-400", name: "Maria Santos" },
    { initials: "PC", color: "bg-blue-400", name: "Pedro Costa" },
    { initials: "AL", color: "bg-green-400", name: "Ana Lima" },
  ];

  const days = Array.from({ length: 30 }, (_, i) => i + 1);

  const quickActions = [
    { icon: Users, label: "Cadastrar aluno", to: "/alunos" as const },
    { icon: ClipboardList, label: "Alunos para exame", to: "/connectai" as const },
    { icon: Calendar, label: "Agendar aulas", to: "/agenda" as const },
    { icon: Car, label: "Veículos disponíveis", to: "/veiculos" as const },
    { icon: Trophy, label: "Aprovados recentes", to: "/connectai" as const },
    { icon: BookOpen, label: "Lista de alunos", to: "/alunos" as const },
  ];

  return (
    <div className="dashboard-ref min-h-full bg-[#050505] p-6 text-white">
      {/* Title & Stats Row */}
      <div className="mb-6 flex items-center gap-6">
        <h1 className="text-4xl font-bold text-white">Gestão de Alunos</h1>
        <CircularProgress value={78} />
        <div className="ml-4 flex items-center gap-16">
          <div>
            <div className="text-sm text-white/50">Total de Alunos</div>
            <div className="text-4xl font-bold text-white">
              1.248<span className="ml-1 text-lg text-[#84cc16]">ativos</span>
            </div>
          </div>
          <div>
            <div className="text-sm text-white/50">Aprovações Mês</div>
            <div className="text-4xl font-bold text-white">
              156<span className="ml-1 text-lg text-[#84cc16]">alunos</span>
            </div>
          </div>
          <div>
            <div className="text-sm text-white/50">Aulas Hoje</div>
            <div className="text-4xl font-bold text-white">
              42<span className="ml-1 text-lg text-[#84cc16]">aulas</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex items-center gap-2">
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => setActiveFilter(filter)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition-all",
              activeFilter === filter
                ? "border border-[#262626] bg-[#0d0d0d] text-white"
                : "text-white/50 hover:text-white",
            )}
          >
            {filter}
          </button>
        ))}
        <Link
          to="/alunos"
          className="ml-1 flex h-9 w-9 items-center justify-center rounded-full bg-[#84cc16] transition-colors hover:bg-[#84cc16]/90"
          aria-label="Cadastrar aluno"
        >
          <Plus className="h-4 w-4 text-black" />
        </Link>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-12 gap-5">
        <div className="col-span-8 space-y-5">
          <div className="rounded-3xl bg-[#84cc16] p-5">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20">
                    <Car className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">Frota</div>
                    <div className="text-xs text-white/60">12 veículos</div>
                  </div>
                </div>
                <div className="-space-x-2 ml-6 flex">
                  {instructors.map((instructor, i) => (
                    <Avatar key={i} className="h-8 w-8 border-2 border-[#84cc16]">
                      <AvatarFallback className={`${instructor.color} text-xs text-white`}>
                        {instructor.initials}
                      </AvatarFallback>
                    </Avatar>
                  ))}
                  <button
                    type="button"
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#84cc16] bg-white/20 text-white"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
                >
                  <Pencil className="h-4 w-4 text-white" />
                </button>
                <button
                  type="button"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
                >
                  <Calendar className="h-4 w-4 text-white" />
                </button>
              </div>
            </div>

            <div className="relative mb-5">
              <div className="h-0.5 rounded-full bg-white/30">
                <div className="h-0.5 w-3/4 rounded-full bg-white" />
              </div>
              <div className="absolute left-3/4 top-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className="h-3 w-3 rounded-full bg-white shadow-lg" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="rounded-2xl bg-white/10 p-4">
                <div className="mb-3 text-xs text-white/70">Data do Exame</div>
                <div className="grid grid-cols-7 gap-1">
                  {days.map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setSelectedDay(day)}
                      className={cn(
                        "flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-medium transition-all",
                        day === selectedDay
                          ? "bg-black text-[#84cc16]"
                          : "text-white/70 hover:bg-white/10",
                      )}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-white/10 p-4">
                <div className="mb-3 text-xs text-white/70">Tipo de Aula</div>
                <div className="mb-4 space-y-2">
                  {plans.map((plan) => (
                    <button
                      key={plan}
                      type="button"
                      onClick={() => setActivePlan(plan)}
                      className={cn(
                        "w-full rounded-lg px-3 py-2 text-xs font-medium transition-all",
                        activePlan === plan
                          ? "bg-white text-black"
                          : "bg-white/10 text-white/70 hover:bg-white/20",
                      )}
                    >
                      {plan}
                    </button>
                  ))}
                </div>
                <div className="flex items-end gap-1">
                  <span className="text-3xl font-bold text-white">25</span>
                  <span className="mb-1 text-xs text-white/50">aulas restantes</span>
                </div>
              </div>

              <div className="rounded-2xl bg-white/10 p-4">
                <div className="mb-3 text-xs text-white/70">Recebimentos</div>
                <div className="mb-3 flex h-24 items-end justify-between gap-2">
                  <div className="flex flex-1 flex-col items-center gap-1">
                    <span className="text-[8px] text-white/60">R$ 8.420</span>
                    <div className="h-10 w-full rounded-t-md bg-black/80" />
                  </div>
                  <div className="flex flex-1 flex-col items-center gap-1">
                    <span className="text-[8px] text-white/60">R$ 24.850</span>
                    <div className="h-16 w-full rounded-t-md bg-black/80" />
                  </div>
                  <div className="flex flex-1 flex-col items-center gap-1">
                    <span className="text-[8px] text-white/60">R$ 45.320</span>
                    <div className="h-24 w-full rounded-t-md bg-black/80" />
                  </div>
                </div>
                <div className="flex gap-2">
                  {paymentMethods.map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setActivePayment(method)}
                      className={cn(
                        "flex-1 rounded-lg py-2 text-xs font-medium transition-all",
                        activePayment === method
                          ? "bg-black text-[#84cc16]"
                          : "bg-white/10 text-white/70 hover:bg-white/20",
                      )}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4">
            <div className="rounded-2xl bg-[#0d0d0d] p-4">
              <div className="text-xs text-white/50">Próximo Exame</div>
              <div className="mt-1 flex items-end gap-0.5">
                <span className="text-3xl font-bold text-white">18</span>
                <sup className="mb-3 text-xs text-white/50">jun</sup>
              </div>
              <div className="text-sm text-white/50">8 alunos</div>
            </div>
            <div className="rounded-2xl bg-[#0d0d0d] p-4">
              <div className="text-xs text-white/50">Instrutores</div>
              <div className="mt-1 flex items-end gap-0.5">
                <span className="text-3xl font-bold text-white">8</span>
                <sup className="mb-3 text-xs text-[#84cc16]">ativos</sup>
              </div>
            </div>
            <div className="rounded-2xl bg-[#0d0d0d] p-4">
              <div className="text-xs text-white/50">Receita Mensal</div>
              <div className="mt-1 flex items-end gap-0.5">
                <span className="text-2xl font-bold text-white">R$ 78.590</span>
              </div>
            </div>
            <div className="relative rounded-2xl bg-[#0d0d0d] p-4">
              <div className="text-xs text-white/50">Taxa Aprovação</div>
              <div className="mt-1 text-3xl font-bold text-white">92%</div>
              <div className="absolute right-4 top-4">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#84cc16]">
                  <Check className="h-3 w-3 text-black" />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-3">
            <div className="flex items-center justify-between rounded-2xl bg-[#0d0d0d] p-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500">
                  <FileText className="h-4 w-4 text-white" />
                </div>
                <div>
                  <div className="text-xs font-medium text-white">DETRAN</div>
                  <div className="text-[10px] text-white/50">Integração</div>
                </div>
              </div>
              <button
                type="button"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1a1a1a]"
              >
                <Pencil className="h-3 w-3 text-white/60" />
              </button>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-[#262626] bg-[#0d0d0d]/50 p-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-500">
                  <Calendar className="h-4 w-4 text-white" />
                </div>
                <div>
                  <div className="text-xs font-medium text-white">Agenda</div>
                  <div className="text-[10px] text-white/50">Sincronizar</div>
                </div>
              </div>
              <button
                type="button"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1a1a1a]"
              >
                <Pencil className="h-3 w-3 text-white/60" />
              </button>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-[#262626] bg-[#0d0d0d]/50 p-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500">
                  <GraduationCap className="h-4 w-4 text-white" />
                </div>
                <div>
                  <div className="text-xs font-medium text-white">Cursos</div>
                  <div className="text-[10px] text-white/50">Online</div>
                </div>
              </div>
              <button
                type="button"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1a1a1a]"
              >
                <Pencil className="h-3 w-3 text-white/60" />
              </button>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-[#262626] bg-[#0d0d0d]/50 p-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500">
                  <Users className="h-4 w-4 text-white" />
                </div>
                <div>
                  <div className="text-xs font-medium text-white">Alunos</div>
                  <div className="text-[10px] text-white/50">Portal</div>
                </div>
              </div>
              <button
                type="button"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1a1a1a]"
              >
                <Pencil className="h-3 w-3 text-white/60" />
              </button>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-[#0d0d0d] p-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500">
                  <FileText className="h-4 w-4 text-white" />
                </div>
                <div>
                  <div className="text-xs font-medium text-white">Relatórios</div>
                  <div className="text-[10px] text-white/50">Exportar</div>
                </div>
              </div>
              <button
                type="button"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1a1a1a]"
              >
                <Pencil className="h-3 w-3 text-white/60" />
              </button>
            </div>
          </div>
        </div>

        <div className="col-span-4 space-y-4">
          <div className="rounded-3xl border border-[#84cc16]/20 bg-gradient-to-b from-[#84cc16]/20 to-transparent p-6">
            <h2 className="mb-2 text-3xl font-bold text-white">Bom dia, {userName}</h2>
            <p className="mb-6 text-sm text-white/60">
              Como posso ajudar você hoje? Use o microfone para falar ou + para anexos.
            </p>

            <div className="mb-6 flex items-center gap-2 rounded-full border border-[#262626] bg-[#0d0d0d]/80 p-2">
              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1a1a1a] hover:bg-[#1a1a1a]/80"
              >
                <Plus className="h-5 w-5 text-white/60" />
              </button>
              <input
                type="text"
                readOnly
                placeholder="Pergunte qualquer coisa..."
                className="flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/40"
              />
              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1a1a1a] hover:bg-[#1a1a1a]/80"
              >
                <Mic className="h-5 w-5 text-white/60" />
              </button>
              <Link
                to="/connectai"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#84cc16] hover:bg-[#84cc16]/90"
              >
                <ArrowUp className="h-5 w-5 text-black" />
              </Link>
            </div>

            <div className="flex flex-wrap gap-2">
              {quickActions.map((action, i) => (
                <Link
                  key={i}
                  to={action.to}
                  className="flex items-center gap-2 rounded-full border border-[#262626] bg-[#0d0d0d]/60 px-4 py-2 text-sm text-white/80 transition-all hover:border-[#84cc16]/50 hover:bg-[#0d0d0d]"
                >
                  <action.icon className="h-4 w-4 text-[#84cc16]" />
                  {action.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="rounded-2xl bg-[#f5f5f0] p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-200">
                    <ClipboardList className="h-5 w-5 text-neutral-600" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-neutral-900">Exame Prático</div>
                    <div className="text-xs text-neutral-500">8 alunos agendados</div>
                  </div>
                </div>
                <button
                  type="button"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-200 hover:bg-neutral-300"
                >
                  <Pencil className="h-4 w-4 text-neutral-600" />
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-[#f5f5f0] p-4">
              <div className="mb-1 text-xs text-neutral-500">Aulas agendadas hoje</div>
              <div className="flex items-center justify-between">
                <div className="text-4xl font-bold text-neutral-900">
                  42<span className="ml-1 text-lg font-normal text-neutral-500">aulas</span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-200 hover:bg-neutral-300"
                  >
                    <X className="h-4 w-4 text-neutral-500" />
                  </button>
                  <button
                    type="button"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#84cc16] hover:bg-[#84cc16]/90"
                  >
                    <Check className="h-4 w-4 text-black" />
                  </button>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#f5f5f0] p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-100">
                    <Car className="h-5 w-5 text-lime-600" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-neutral-900">Veículos</div>
                    <div className="text-xs text-neutral-500">10 disponíveis</div>
                  </div>
                </div>
                <button
                  type="button"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-200 hover:bg-neutral-300"
                >
                  <Pencil className="h-4 w-4 text-neutral-600" />
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-[#f5f5f0] p-4">
              <div className="mb-1 text-xs text-neutral-500">Aprovações este mês</div>
              <div className="flex items-center justify-between">
                <div className="text-4xl font-bold text-neutral-900">156</div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-200 hover:bg-neutral-300"
                  >
                    <X className="h-4 w-4 text-neutral-500" />
                  </button>
                  <button
                    type="button"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#84cc16] hover:bg-[#84cc16]/90"
                  >
                    <Check className="h-4 w-4 text-black" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
