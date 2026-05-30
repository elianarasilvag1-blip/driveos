"use client"

import { useState } from "react"
import {
  Sparkles,
  Send,
  Mic,
  Plus,
  UserPlus,
  CalendarCheck,
  ClipboardList,
  Car,
  Trophy,
  Users,
  X,
  Zap,
  AlertTriangle,
  TrendingUp,
  Bot,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

const quickActions = [
  { icon: UserPlus, label: "Cadastrar aluno" },
  { icon: CalendarCheck, label: "Alunos para exame" },
  { icon: ClipboardList, label: "Agendar aulas" },
  { icon: Car, label: "Veículos disponíveis" },
  { icon: Trophy, label: "Aprovados recentes" },
  { icon: Users, label: "Lista de alunos" },
]

const aiSuggestions = [
  {
    icon: AlertTriangle,
    title: "3 tarefas atrasadas",
    description: "Você tem cobranças pendentes. Quer que eu reagende automaticamente?",
    action: "Reagendar",
    priority: "high",
  },
  {
    icon: TrendingUp,
    title: "Produtividade em alta",
    description: "Você concluiu 5 tarefas hoje. Isso é 30% mais produtivo que ontem!",
    priority: "success",
  },
  {
    icon: Zap,
    title: "Aluno sem resposta",
    description: "Carlos não respondeu há 2 dias. Quer que eu envie um lembrete?",
    action: "Enviar lembrete",
    priority: "medium",
  },
]

export function AIAssistant() {
  const [message, setMessage] = useState("")
  const [isExpanded, setIsExpanded] = useState(true)

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return "Bom dia"
    if (hour < 18) return "Boa tarde"
    return "Boa noite"
  }

  return (
    <Card className="bg-card border-border overflow-hidden">
      {/* AI Header with Gradient */}
      <div className="relative bg-gradient-radial pt-8 pb-6 px-6 text-center border-b border-border">
        {/* Floating AI Avatar */}
        <div className="relative inline-block mb-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center glow-primary">
            <Bot className="w-8 h-8 text-primary" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-[#22c55e] rounded-full flex items-center justify-center ring-2 ring-card">
            <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
          </div>
        </div>

        <h2 className="text-2xl font-bold text-foreground mb-1">
          {getGreeting()}, <span className="text-gradient">Elianara</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          Como posso ajudar você hoje? Use o microfone para falar ou + para anexos.
        </p>
      </div>

      <CardContent className="p-4">
        {/* AI Input */}
        <div className="relative mb-4">
          <div className="flex items-center gap-2 p-1 rounded-xl bg-secondary border border-border focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all">
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 shrink-0 text-muted-foreground hover:text-primary hover:bg-primary/10"
            >
              <Plus className="h-5 w-5" />
            </Button>
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Pergunte qualquer coisa..."
              className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 px-0"
            />
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 shrink-0 text-muted-foreground hover:text-primary hover:bg-primary/10"
            >
              <Mic className="h-5 w-5" />
            </Button>
            <Button
              size="icon"
              className="h-10 w-10 shrink-0 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-4">
          <div className="flex flex-wrap gap-2">
            {quickActions.map((action) => (
              <Button
                key={action.label}
                variant="outline"
                size="sm"
                className="gap-2 bg-secondary/50 border-border hover:border-primary hover:text-primary text-xs"
              >
                <action.icon className="h-3.5 w-3.5" />
                {action.label}
              </Button>
            ))}
          </div>
        </div>

        {/* AI Suggestions */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              Sugestões da IA
            </h3>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs text-muted-foreground hover:text-foreground"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? "Ocultar" : "Mostrar"}
            </Button>
          </div>

          {isExpanded && (
            <div className="space-y-2">
              {aiSuggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className={cn(
                    "p-3 rounded-lg border transition-all hover:border-primary/30 cursor-pointer group",
                    suggestion.priority === "high" && "bg-[#ef4444]/5 border-[#ef4444]/20",
                    suggestion.priority === "medium" && "bg-[#facc15]/5 border-[#facc15]/20",
                    suggestion.priority === "success" && "bg-[#22c55e]/5 border-[#22c55e]/20"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        "p-2 rounded-lg shrink-0",
                        suggestion.priority === "high" && "bg-[#ef4444]/10 text-[#ef4444]",
                        suggestion.priority === "medium" && "bg-[#facc15]/10 text-[#facc15]",
                        suggestion.priority === "success" && "bg-[#22c55e]/10 text-[#22c55e]"
                      )}
                    >
                      <suggestion.icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground mb-0.5">
                        {suggestion.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {suggestion.description}
                      </p>
                    </div>
                    {suggestion.action && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs opacity-0 group-hover:opacity-100 transition-opacity border-border hover:border-primary hover:text-primary"
                      >
                        {suggestion.action}
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
