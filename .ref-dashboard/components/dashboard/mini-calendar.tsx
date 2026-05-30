"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const daysOfWeek = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
const months = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
]

// Mock events
const events: { [key: string]: { count: number; hasHighPriority: boolean } } = {
  "2026-05-18": { count: 3, hasHighPriority: true },
  "2026-05-19": { count: 2, hasHighPriority: false },
  "2026-05-21": { count: 1, hasHighPriority: false },
  "2026-05-25": { count: 4, hasHighPriority: true },
  "2026-05-29": { count: 2, hasHighPriority: true },
}

export function MiniCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 4, 29)) // May 29, 2026
  const [selectedDate, setSelectedDate] = useState(new Date(2026, 4, 29))

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const firstDayOfMonth = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1))
  }

  const days = []
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(null)
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i)
  }

  const getDateString = (day: number) => {
    return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
  }

  const isToday = (day: number) => {
    const today = new Date()
    return (
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    )
  }

  const isSelected = (day: number) => {
    return (
      day === selectedDate.getDate() &&
      month === selectedDate.getMonth() &&
      year === selectedDate.getFullYear()
    )
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-foreground">
            Agenda
          </CardTitle>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={prevMonth}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium text-foreground min-w-[100px] text-center">
              {months[month]} {year}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={nextMonth}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {daysOfWeek.map((day) => (
            <div
              key={day}
              className="text-center text-xs font-medium text-muted-foreground py-1"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} className="h-9" />
            }

            const dateString = getDateString(day)
            const event = events[dateString]
            const today = isToday(day)
            const selected = isSelected(day)

            return (
              <button
                key={day}
                onClick={() => setSelectedDate(new Date(year, month, day))}
                className={cn(
                  "h-9 rounded-lg text-sm font-medium transition-all relative",
                  "hover:bg-secondary",
                  today && !selected && "ring-1 ring-primary text-primary",
                  selected && "bg-primary text-primary-foreground hover:bg-primary/90",
                  !today && !selected && "text-foreground"
                )}
              >
                {day}
                {event && !selected && (
                  <div
                    className={cn(
                      "absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full",
                      event.hasHighPriority ? "bg-[#ef4444]" : "bg-primary"
                    )}
                  />
                )}
              </button>
            )
          })}
        </div>

        {/* Selected Date Events */}
        <div className="mt-4 pt-4 border-t border-border">
          <p className="text-xs text-muted-foreground mb-2">
            Eventos para {selectedDate.getDate()} de {months[selectedDate.getMonth()]}
          </p>
          <div className="space-y-2">
            <div className="flex items-center gap-2 p-2 rounded-lg bg-secondary/50">
              <div className="w-1 h-8 rounded-full bg-primary" />
              <div>
                <p className="text-sm font-medium text-foreground">Aula prática - João</p>
                <p className="text-xs text-muted-foreground">14:00 - 15:00</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-2 rounded-lg bg-secondary/50">
              <div className="w-1 h-8 rounded-full bg-[#ef4444]" />
              <div>
                <p className="text-sm font-medium text-foreground">Exame teórico - Maria</p>
                <p className="text-xs text-muted-foreground">16:00 - 17:00</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
