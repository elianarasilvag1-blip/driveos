"use client"

import { Bell, Search, Plus, MessageSquare, History } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

export function Header() {
  return (
    <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm flex items-center justify-between px-6">
      {/* Search */}
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Pesquisar alunos, tarefas, aulas..."
            className="pl-10 bg-secondary border-border focus:border-primary focus:ring-primary/20"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" className="gap-2 border-border hover:border-primary hover:text-primary">
          <MessageSquare className="h-4 w-4" />
          <span className="hidden sm:inline">Nova conversa</span>
        </Button>
        <Button variant="outline" size="sm" className="gap-2 border-border hover:border-primary hover:text-primary">
          <History className="h-4 w-4" />
          <span className="hidden sm:inline">Histórico</span>
        </Button>
        <div className="w-px h-6 bg-border mx-2" />
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center bg-primary text-primary-foreground text-[10px]">
            5
          </Badge>
        </Button>
        <Button size="sm" className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 glow-primary-sm">
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Nova Tarefa</span>
        </Button>
      </div>
    </header>
  )
}
