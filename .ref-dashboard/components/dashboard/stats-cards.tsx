"use client"

import { CheckCircle2, Clock, TrendingUp, ListTodo, ArrowUp, ArrowDown } from "lucide-react"
import { Card } from "@/components/ui/card"

const stats = [
  {
    label: "Concluídas",
    value: "24",
    change: "+12%",
    trend: "up",
    icon: CheckCircle2,
    color: "text-[#22c55e]",
    bgColor: "bg-[#22c55e]/10",
    borderColor: "border-[#22c55e]/20",
  },
  {
    label: "Pendentes",
    value: "8",
    change: "-3",
    trend: "down",
    icon: Clock,
    color: "text-[#facc15]",
    bgColor: "bg-[#facc15]/10",
    borderColor: "border-[#facc15]/20",
  },
  {
    label: "Produtividade",
    value: "87%",
    change: "+5%",
    trend: "up",
    icon: TrendingUp,
    color: "text-primary",
    bgColor: "bg-primary/10",
    borderColor: "border-primary/20",
  },
  {
    label: "Total do Mês",
    value: "142",
    change: "+28%",
    trend: "up",
    icon: ListTodo,
    color: "text-[#3b82f6]",
    bgColor: "bg-[#3b82f6]/10",
    borderColor: "border-[#3b82f6]/20",
  },
]

export function StatsCards() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <Card
          key={stat.label}
          className={`p-4 bg-card border ${stat.borderColor} hover:border-primary/40 transition-all cursor-pointer group`}
        >
          <div className="flex items-start justify-between mb-3">
            <div className={`p-2.5 rounded-xl ${stat.bgColor} ${stat.color} group-hover:scale-110 transition-transform`}>
              <stat.icon className="h-5 w-5" />
            </div>
            <div
              className={`flex items-center gap-1 text-xs ${
                stat.trend === "up" ? "text-[#22c55e]" : "text-[#ef4444]"
              }`}
            >
              {stat.trend === "up" ? (
                <ArrowUp className="h-3 w-3" />
              ) : (
                <ArrowDown className="h-3 w-3" />
              )}
              {stat.change}
            </div>
          </div>
          <p className="text-2xl font-bold text-foreground mb-1">{stat.value}</p>
          <p className="text-sm text-muted-foreground">{stat.label}</p>
        </Card>
      ))}
    </div>
  )
}
