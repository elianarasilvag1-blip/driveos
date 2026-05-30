"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Trophy, Medal, Award } from "lucide-react"

const recentApproved = [
  {
    id: "1",
    name: "Ana Costa",
    initials: "AC",
    examType: "Prático",
    date: "Hoje",
    score: "10/10",
  },
  {
    id: "2",
    name: "Pedro Lima",
    initials: "PL",
    examType: "Teórico",
    date: "Ontem",
    score: "28/30",
  },
  {
    id: "3",
    name: "Lucia Ferreira",
    initials: "LF",
    examType: "Prático",
    date: "27/05",
    score: "9/10",
  },
]

export function RecentApproved() {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Trophy className="h-5 w-5 text-primary" />
          Aprovados Recentes
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {recentApproved.map((student, index) => (
          <div
            key={student.id}
            className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary/30 transition-colors"
          >
            <div className="relative">
              <Avatar className="h-10 w-10">
                <AvatarImage src="" />
                <AvatarFallback className="bg-primary/10 text-primary text-sm">
                  {student.initials}
                </AvatarFallback>
              </Avatar>
              {index === 0 && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-[#facc15] rounded-full flex items-center justify-center">
                  <Medal className="h-3 w-3 text-black" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm text-foreground truncate">
                {student.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {student.examType} • {student.date}
              </p>
            </div>
            <Badge className="bg-[#22c55e]/10 text-[#22c55e] border-[#22c55e]/20 text-xs">
              {student.score}
            </Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
