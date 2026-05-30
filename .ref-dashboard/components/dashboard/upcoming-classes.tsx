"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Clock, Car, MapPin, MoreHorizontal } from "lucide-react"

const upcomingClasses = [
  {
    id: "1",
    student: {
      name: "João Silva",
      avatar: "",
      initials: "JS",
    },
    type: "Prática",
    time: "14:00 - 15:00",
    vehicle: "Fiat Mobi - ABC-1234",
    location: "Centro",
    status: "confirmed",
  },
  {
    id: "2",
    student: {
      name: "Maria Santos",
      avatar: "",
      initials: "MS",
    },
    type: "Teórica",
    time: "15:30 - 16:30",
    vehicle: null,
    location: "Sala 1",
    status: "pending",
  },
  {
    id: "3",
    student: {
      name: "Carlos Oliveira",
      avatar: "",
      initials: "CO",
    },
    type: "Prática",
    time: "17:00 - 18:00",
    vehicle: "VW Gol - DEF-5678",
    location: "Bairro Norte",
    status: "confirmed",
  },
]

const statusConfig = {
  confirmed: { label: "Confirmada", color: "text-[#22c55e]", bg: "bg-[#22c55e]/10" },
  pending: { label: "Pendente", color: "text-[#facc15]", bg: "bg-[#facc15]/10" },
  cancelled: { label: "Cancelada", color: "text-[#ef4444]", bg: "bg-[#ef4444]/10" },
}

export function UpcomingClasses() {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold text-foreground">
          Próximas Aulas
        </CardTitle>
        <Button variant="ghost" size="sm" className="text-xs text-muted-foreground hover:text-primary">
          Ver todas
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {upcomingClasses.map((classItem) => {
          const status = statusConfig[classItem.status as keyof typeof statusConfig]

          return (
            <div
              key={classItem.id}
              className="p-3 rounded-lg bg-secondary/30 border border-transparent hover:border-primary/20 transition-all group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={classItem.student.avatar} />
                    <AvatarFallback className="bg-primary/10 text-primary text-sm">
                      {classItem.student.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-sm text-foreground">
                      {classItem.student.name}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge
                        variant="outline"
                        className={`text-[10px] px-1.5 py-0 ${status.bg} ${status.color}`}
                      >
                        {status.label}
                      </Badge>
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-secondary/50">
                        {classItem.type}
                      </Badge>
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{classItem.time}</span>
                </div>
                {classItem.vehicle && (
                  <div className="flex items-center gap-1.5">
                    <Car className="h-3.5 w-3.5" />
                    <span>{classItem.vehicle}</span>
                  </div>
                )}
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{classItem.location}</span>
                </div>
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
