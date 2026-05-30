"use client"

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const weeklyData = [
  { day: "Seg", concluidas: 8, pendentes: 2 },
  { day: "Ter", concluidas: 12, pendentes: 3 },
  { day: "Qua", concluidas: 6, pendentes: 4 },
  { day: "Qui", concluidas: 15, pendentes: 1 },
  { day: "Sex", concluidas: 10, pendentes: 2 },
  { day: "Sáb", concluidas: 4, pendentes: 0 },
  { day: "Dom", concluidas: 2, pendentes: 1 },
]

const monthlyData = [
  { week: "Sem 1", produtividade: 78 },
  { week: "Sem 2", produtividade: 85 },
  { week: "Sem 3", produtividade: 72 },
  { week: "Sem 4", produtividade: 92 },
]

export function WeeklyChart() {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold text-foreground">
          Desempenho Semanal
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="tasks" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4 bg-secondary">
            <TabsTrigger value="tasks" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Tarefas
            </TabsTrigger>
            <TabsTrigger value="productivity" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Produtividade
            </TabsTrigger>
          </TabsList>

          <TabsContent value="tasks" className="mt-0">
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#a3a3a3", fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#a3a3a3", fontSize: 12 }}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(132, 204, 22, 0.1)" }}
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-popover border border-border rounded-lg p-3 shadow-lg">
                            <p className="text-sm font-medium text-foreground mb-1">{label}</p>
                            {payload.map((entry, index) => (
                              <p key={index} className="text-xs" style={{ color: entry.color }}>
                                {entry.name === "concluidas" ? "Concluídas" : "Pendentes"}: {entry.value}
                              </p>
                            ))}
                          </div>
                        )
                      }
                      return null
                    }}
                  />
                  <Bar dataKey="concluidas" name="concluidas" fill="#22c55e" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="pendentes" name="pendentes" fill="#facc15" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-[#22c55e]" />
                <span className="text-xs text-muted-foreground">Concluídas</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-[#facc15]" />
                <span className="text-xs text-muted-foreground">Pendentes</span>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="productivity" className="mt-0">
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData}>
                  <defs>
                    <linearGradient id="colorProductivity" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#84cc16" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#84cc16" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                  <XAxis
                    dataKey="week"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#a3a3a3", fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#a3a3a3", fontSize: 12 }}
                    domain={[0, 100]}
                    tickFormatter={(value) => `${value}%`}
                  />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-popover border border-border rounded-lg p-3 shadow-lg">
                            <p className="text-sm font-medium text-foreground mb-1">{label}</p>
                            <p className="text-xs text-primary">
                              Produtividade: {payload[0].value}%
                            </p>
                          </div>
                        )
                      }
                      return null
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="produtividade"
                    stroke="#84cc16"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorProductivity)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-primary" />
                <span className="text-xs text-muted-foreground">Produtividade Mensal</span>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
