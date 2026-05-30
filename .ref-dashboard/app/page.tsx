"use client"

import { useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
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
  Settings,
  Mic,
  ArrowUp,
  ClipboardList,
  BookOpen,
  Trophy,
} from "lucide-react"

// Circular Progress Component
function CircularProgress({ value, size = 72 }: { value: number; size?: number }) {
  const strokeWidth = 5
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const offset = circumference - (value / 100) * circumference

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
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
        <span className="text-base font-bold text-primary">{value}<sup className="text-[10px]">%</sup></span>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const [activeFilter, setActiveFilter] = useState("Cat B")
  const [activePlan, setActivePlan] = useState("Prático")
  const [activePayment, setActivePayment] = useState("Pix")
  const [selectedDay, setSelectedDay] = useState(18)
  const [activeTab, setActiveTab] = useState("Alunos")

  const tabs = ["Dashboard", "Alunos", "Agenda", "Financeiro", "Veículos", "Exames", "Relatórios"]
  const filters = ["Todos", "Cat A", "Cat B", "Cat C", "Cat D", "Cat E", "Renovação"]
  const plans = ["Teórico", "Simulador", "Prático"]
  const paymentMethods = ["Boleto", "Pix", "Cartão"]

  const instructors = [
    { initials: "JS", color: "bg-orange-400", name: "João Silva" },
    { initials: "MS", color: "bg-pink-400", name: "Maria Santos" },
    { initials: "PC", color: "bg-blue-400", name: "Pedro Costa" },
    { initials: "AL", color: "bg-green-400", name: "Ana Lima" },
  ]

  const days = Array.from({ length: 30 }, (_, i) => i + 1)

  const quickActions = [
    { icon: Users, label: "Cadastrar aluno" },
    { icon: ClipboardList, label: "Alunos para exame" },
    { icon: Calendar, label: "Agendar aulas" },
    { icon: Car, label: "Veículos disponíveis" },
    { icon: Trophy, label: "Aprovados recentes" },
    { icon: BookOpen, label: "Lista de alunos" },
  ]

  return (
    <div className="min-h-screen bg-background p-6">
      {/* Header */}
      <header className="flex items-center justify-between mb-8">
        {/* Logo - Dois quadrados empilhados estilo imagem */}
        <div className="flex items-center gap-3">
          <div className="flex flex-col gap-0.5">
            <div className="flex gap-0.5">
              <div className="w-3 h-3 bg-white rounded-[3px]" />
              <div className="w-3 h-3 bg-white rounded-[3px]" />
            </div>
            <div className="flex gap-0.5">
              <div className="w-3 h-3 bg-white rounded-[3px]" />
              <div className="w-3 h-3 bg-transparent" />
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 bg-card/50 rounded-full p-1">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeTab === tab
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground/60 hover:text-foreground"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* User */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3 bg-card rounded-full pl-1 pr-4 py-1">
            <Avatar className="w-8 h-8">
              <AvatarImage src="/placeholder.svg" />
              <AvatarFallback className="bg-lime-200 text-lime-800 text-xs">EM</AvatarFallback>
            </Avatar>
            <div className="text-right">
              <div className="text-sm font-medium text-foreground">Elianara</div>
              <div className="text-xs text-foreground/50">Administrador</div>
            </div>
          </div>
          <button className="w-10 h-10 rounded-full bg-card flex items-center justify-center">
            <Settings className="w-5 h-5 text-foreground/60" />
          </button>
        </div>
      </header>

      {/* Title & Stats Row */}
      <div className="flex items-center gap-6 mb-6">
        <h1 className="text-4xl font-bold text-foreground">Gestão de Alunos</h1>
        <CircularProgress value={78} />
        <div className="flex items-center gap-16 ml-4">
          <div>
            <div className="text-sm text-foreground/50">Total de Alunos</div>
            <div className="text-4xl font-bold text-foreground">
              1.248<span className="text-primary text-lg ml-1">ativos</span>
            </div>
          </div>
          <div>
            <div className="text-sm text-foreground/50">Aprovações Mês</div>
            <div className="text-4xl font-bold text-foreground">
              156<span className="text-primary text-lg ml-1">alunos</span>
            </div>
          </div>
          <div>
            <div className="text-sm text-foreground/50">Aulas Hoje</div>
            <div className="text-4xl font-bold text-foreground">
              42<span className="text-primary text-lg ml-1">aulas</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 mb-6">
        {filters.map((filter) => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              activeFilter === filter
                ? "bg-card text-foreground border border-border"
                : "text-foreground/50 hover:text-foreground"
            }`}
          >
            {filter}
          </button>
        ))}
        <button className="w-9 h-9 rounded-full bg-primary flex items-center justify-center hover:bg-primary/90 transition-colors ml-1">
          <Plus className="w-4 h-4 text-primary-foreground" />
        </button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-12 gap-5">
        {/* Main Card - Left Section */}
        <div className="col-span-8 space-y-5">
          {/* Green Card */}
          <div className="bg-primary rounded-3xl p-5">
            {/* Top Row */}
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
                    <Car className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <div className="text-white font-semibold text-sm">Frota</div>
                    <div className="text-white/60 text-xs">12 veículos</div>
                  </div>
                </div>
                <div className="flex -space-x-2 ml-6">
                  {instructors.map((instructor, i) => (
                    <Avatar key={i} className="w-8 h-8 border-2 border-primary">
                      <AvatarFallback className={`${instructor.color} text-white text-xs`}>
                        {instructor.initials}
                      </AvatarFallback>
                    </Avatar>
                  ))}
                  <button className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center border-2 border-primary text-white">
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20">
                  <Pencil className="w-4 h-4 text-white" />
                </button>
                <button className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20">
                  <Calendar className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="relative mb-5">
              <div className="h-0.5 bg-white/30 rounded-full">
                <div className="h-0.5 bg-white rounded-full w-3/4" />
              </div>
              <div className="absolute top-1/2 left-3/4 -translate-y-1/2 -translate-x-1/2">
                <div className="w-3 h-3 bg-white rounded-full shadow-lg" />
              </div>
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-3 gap-4">
              {/* Calendar */}
              <div className="bg-white/10 rounded-2xl p-4">
                <div className="text-xs text-white/70 mb-3">Data do Exame</div>
                <div className="grid grid-cols-7 gap-1">
                  {days.map((day) => (
                    <button
                      key={day}
                      onClick={() => setSelectedDay(day)}
                      className={`w-6 h-6 rounded-full text-[10px] font-medium transition-all flex items-center justify-center ${
                        day === selectedDay
                          ? "bg-primary-foreground text-primary"
                          : "text-white/70 hover:bg-white/10"
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tipo de Aula */}
              <div className="bg-white/10 rounded-2xl p-4">
                <div className="text-xs text-white/70 mb-3">Tipo de Aula</div>
                <div className="space-y-2 mb-4">
                  {plans.map((plan) => (
                    <button
                      key={plan}
                      onClick={() => setActivePlan(plan)}
                      className={`w-full py-2 px-3 rounded-lg text-xs font-medium transition-all ${
                        activePlan === plan
                          ? "bg-white text-primary-foreground"
                          : "bg-white/10 text-white/70 hover:bg-white/20"
                      }`}
                    >
                      {plan}
                    </button>
                  ))}
                </div>
                <div className="flex items-end gap-1">
                  <span className="text-3xl font-bold text-white">25</span>
                  <span className="text-white/50 text-xs mb-1">aulas restantes</span>
                </div>
              </div>

              {/* Forma de Pagamento - Bar Chart */}
              <div className="bg-white/10 rounded-2xl p-4">
                <div className="text-xs text-white/70 mb-3">Recebimentos</div>
                <div className="flex items-end justify-between h-24 gap-2 mb-3">
                  <div className="flex flex-col items-center gap-1 flex-1">
                    <span className="text-[8px] text-white/60">R$ 8.420</span>
                    <div className="w-full bg-primary-foreground/80 rounded-t-md h-10" />
                  </div>
                  <div className="flex flex-col items-center gap-1 flex-1">
                    <span className="text-[8px] text-white/60">R$ 24.850</span>
                    <div className="w-full bg-primary-foreground/80 rounded-t-md h-16" />
                  </div>
                  <div className="flex flex-col items-center gap-1 flex-1">
                    <span className="text-[8px] text-white/60">R$ 45.320</span>
                    <div className="w-full bg-primary-foreground/80 rounded-t-md h-24" />
                  </div>
                </div>
                <div className="flex gap-2">
                  {paymentMethods.map((method) => (
                    <button
                      key={method}
                      onClick={() => setActivePayment(method)}
                      className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${
                        activePayment === method
                          ? "bg-primary-foreground text-primary"
                          : "bg-white/10 text-white/70 hover:bg-white/20"
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Stats */}
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-card rounded-2xl p-4">
              <div className="text-xs text-foreground/50">Próximo Exame</div>
              <div className="flex items-end gap-0.5 mt-1">
                <span className="text-3xl font-bold text-foreground">18</span>
                <sup className="text-xs text-foreground/50 mb-3">jun</sup>
              </div>
              <div className="text-sm text-foreground/50">8 alunos</div>
            </div>
            <div className="bg-card rounded-2xl p-4">
              <div className="text-xs text-foreground/50">Instrutores</div>
              <div className="flex items-end gap-0.5 mt-1">
                <span className="text-3xl font-bold text-foreground">8</span>
                <sup className="text-xs text-primary mb-3">ativos</sup>
              </div>
            </div>
            <div className="bg-card rounded-2xl p-4">
              <div className="text-xs text-foreground/50">Receita Mensal</div>
              <div className="flex items-end gap-0.5 mt-1">
                <span className="text-2xl font-bold text-foreground">R$ 78.590</span>
              </div>
            </div>
            <div className="bg-card rounded-2xl p-4 relative">
              <div className="text-xs text-foreground/50">Taxa Aprovação</div>
              <div className="text-3xl font-bold text-foreground mt-1">92%</div>
              <div className="absolute top-4 right-4">
                <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                  <Check className="w-3 h-3 text-primary-foreground" />
                </div>
              </div>
            </div>
          </div>

          {/* Integration Cards */}
          <div className="grid grid-cols-5 gap-3">
            <div className="rounded-2xl p-4 flex items-center justify-between bg-card">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center">
                  <FileText className="w-4 h-4 text-white" />
                </div>
                <div>
                  <div className="text-xs font-medium text-foreground">DETRAN</div>
                  <div className="text-[10px] text-foreground/50">Integração</div>
                </div>
              </div>
              <button className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center">
                <Pencil className="w-3 h-3 text-foreground/60" />
              </button>
            </div>
            <div className="rounded-2xl p-4 flex items-center justify-between bg-card/50 border border-border">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-green-500 flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-white" />
                </div>
                <div>
                  <div className="text-xs font-medium text-foreground">Agenda</div>
                  <div className="text-[10px] text-foreground/50">Sincronizar</div>
                </div>
              </div>
              <button className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center">
                <Pencil className="w-3 h-3 text-foreground/60" />
              </button>
            </div>
            <div className="rounded-2xl p-4 flex items-center justify-between bg-card/50 border border-border">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
                  <GraduationCap className="w-4 h-4 text-white" />
                </div>
                <div>
                  <div className="text-xs font-medium text-foreground">Cursos</div>
                  <div className="text-[10px] text-foreground/50">Online</div>
                </div>
              </div>
              <button className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center">
                <Pencil className="w-3 h-3 text-foreground/60" />
              </button>
            </div>
            <div className="rounded-2xl p-4 flex items-center justify-between bg-card/50 border border-border">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-purple-500 flex items-center justify-center">
                  <Users className="w-4 h-4 text-white" />
                </div>
                <div>
                  <div className="text-xs font-medium text-foreground">Alunos</div>
                  <div className="text-[10px] text-foreground/50">Portal</div>
                </div>
              </div>
              <button className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center">
                <Pencil className="w-3 h-3 text-foreground/60" />
              </button>
            </div>
            <div className="rounded-2xl p-4 flex items-center justify-between bg-card">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-rose-500 flex items-center justify-center">
                  <FileText className="w-4 h-4 text-white" />
                </div>
                <div>
                  <div className="text-xs font-medium text-foreground">Relatórios</div>
                  <div className="text-[10px] text-foreground/50">Exportar</div>
                </div>
              </div>
              <button className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center">
                <Pencil className="w-3 h-3 text-foreground/60" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Section - AI Assistant */}
        <div className="col-span-4 space-y-4">
          {/* AI Card - Main */}
          <div className="bg-gradient-to-b from-primary/20 to-transparent rounded-3xl p-6 border border-primary/20">
            <h2 className="text-3xl font-bold text-foreground mb-2">Bom dia, Elianara</h2>
            <p className="text-foreground/60 text-sm mb-6">
              Como posso ajudar você hoje? Use o microfone para falar ou + para anexos.
            </p>

            {/* AI Input */}
            <div className="bg-card/80 rounded-full p-2 flex items-center gap-2 border border-border mb-6">
              <button className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-secondary/80">
                <Plus className="w-5 h-5 text-foreground/60" />
              </button>
              <input
                type="text"
                placeholder="Pergunte qualquer coisa..."
                className="flex-1 bg-transparent text-foreground placeholder:text-foreground/40 text-sm outline-none"
              />
              <button className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-secondary/80">
                <Mic className="w-5 h-5 text-foreground/60" />
              </button>
              <button className="w-10 h-10 rounded-full bg-primary flex items-center justify-center hover:bg-primary/90">
                <ArrowUp className="w-5 h-5 text-primary-foreground" />
              </button>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap gap-2">
              {quickActions.map((action, i) => (
                <button
                  key={i}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-card/60 border border-border text-sm text-foreground/80 hover:bg-card hover:border-primary/50 transition-all"
                >
                  <action.icon className="w-4 h-4 text-primary" />
                  {action.label}
                </button>
              ))}
            </div>
          </div>

          {/* Stacked Cards */}
          <div className="space-y-3">
            {/* Card 1 - Alunos para Exame */}
            <div className="bg-[#f5f5f0] rounded-2xl p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-neutral-200 flex items-center justify-center">
                    <ClipboardList className="w-5 h-5 text-neutral-600" />
                  </div>
                  <div>
                    <div className="text-neutral-900 font-medium text-sm">Exame Prático</div>
                    <div className="text-neutral-500 text-xs">8 alunos agendados</div>
                  </div>
                </div>
                <button className="w-8 h-8 rounded-full bg-neutral-200 flex items-center justify-center hover:bg-neutral-300">
                  <Pencil className="w-4 h-4 text-neutral-600" />
                </button>
              </div>
            </div>

            {/* Card 2 - Aulas Hoje */}
            <div className="bg-[#f5f5f0] rounded-2xl p-4">
              <div className="text-neutral-500 text-xs mb-1">Aulas agendadas hoje</div>
              <div className="flex items-center justify-between">
                <div className="text-4xl font-bold text-neutral-900">
                  42<span className="text-lg ml-1 font-normal text-neutral-500">aulas</span>
                </div>
                <div className="flex gap-2">
                  <button className="w-8 h-8 rounded-full bg-neutral-200 flex items-center justify-center hover:bg-neutral-300">
                    <X className="w-4 h-4 text-neutral-500" />
                  </button>
                  <button className="w-8 h-8 rounded-full bg-[#84cc16] flex items-center justify-center hover:bg-[#84cc16]/90">
                    <Check className="w-4 h-4 text-black" />
                  </button>
                </div>
              </div>
            </div>

            {/* Card 3 - Veículos */}
            <div className="bg-[#f5f5f0] rounded-2xl p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-lime-100 flex items-center justify-center">
                    <Car className="w-5 h-5 text-lime-600" />
                  </div>
                  <div>
                    <div className="text-neutral-900 font-medium text-sm">Veículos</div>
                    <div className="text-neutral-500 text-xs">10 disponíveis</div>
                  </div>
                </div>
                <button className="w-8 h-8 rounded-full bg-neutral-200 flex items-center justify-center hover:bg-neutral-300">
                  <Pencil className="w-4 h-4 text-neutral-600" />
                </button>
              </div>
            </div>

            {/* Card 4 - Aprovações */}
            <div className="bg-[#f5f5f0] rounded-2xl p-4">
              <div className="text-neutral-500 text-xs mb-1">Aprovações este mês</div>
              <div className="flex items-center justify-between">
                <div className="text-4xl font-bold text-neutral-900">156</div>
                <div className="flex gap-2">
                  <button className="w-8 h-8 rounded-full bg-neutral-200 flex items-center justify-center hover:bg-neutral-300">
                    <X className="w-4 h-4 text-neutral-500" />
                  </button>
                  <button className="w-8 h-8 rounded-full bg-[#84cc16] flex items-center justify-center hover:bg-[#84cc16]/90">
                    <Check className="w-4 h-4 text-black" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
