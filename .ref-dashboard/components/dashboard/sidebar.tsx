"use client"

import { useState } from "react"
import {
  LayoutDashboard,
  Users,
  Calendar,
  Car,
  ClipboardList,
  BookOpen,
  CreditCard,
  Settings,
  Bell,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  GraduationCap,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "#", active: true },
  { icon: Users, label: "Alunos", href: "#", badge: "32" },
  { icon: Calendar, label: "Agenda", href: "#", badge: "5" },
  { icon: Car, label: "Veículos", href: "#" },
  { icon: ClipboardList, label: "Tarefas", href: "#", badge: "8" },
  { icon: BookOpen, label: "Aulas", href: "#" },
  { icon: GraduationCap, label: "Exames", href: "#", badge: "3" },
  { icon: CreditCard, label: "Financeiro", href: "#" },
]

const bottomItems = [
  { icon: Settings, label: "Configurações", href: "#" },
  { icon: LogOut, label: "Sair", href: "#" },
]

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className={cn(
        "flex flex-col h-screen bg-sidebar border-r border-sidebar-border transition-all duration-300",
        collapsed ? "w-[72px]" : "w-[260px]"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
        <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
          <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
            <Car className="w-5 h-5 text-primary" />
          </div>
          {!collapsed && (
            <div className="flex items-center gap-1">
              <span className="font-bold text-lg text-foreground">DriveOS</span>
              <span className="font-bold text-lg text-primary">IA</span>
            </div>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className={cn("h-8 w-8", collapsed && "absolute -right-3 bg-sidebar border border-sidebar-border")}
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* User Profile */}
      <div className={cn("p-4 border-b border-sidebar-border", collapsed && "px-2")}>
        <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
          <Avatar className="h-10 w-10 ring-2 ring-primary/30">
            <AvatarImage src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-5qS6nKlRQ39FBvy8quAGboOjo0w8GK.png" />
            <AvatarFallback className="bg-primary/20 text-primary">EM</AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm text-foreground truncate">Elianara Montenegro</p>
              <p className="text-xs text-muted-foreground truncate">Administradora</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
        {menuItems.map((item) => (
          <a
            key={item.label}
            href={item.href}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group",
              item.active
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent",
              collapsed && "justify-center px-2"
            )}
          >
            <item.icon className={cn("h-5 w-5 shrink-0", item.active && "text-primary")} />
            {!collapsed && (
              <>
                <span className="text-sm font-medium">{item.label}</span>
                {item.badge && (
                  <Badge
                    variant="secondary"
                    className={cn(
                      "ml-auto h-5 px-2 text-xs",
                      item.active ? "bg-primary/20 text-primary" : "bg-sidebar-accent"
                    )}
                  >
                    {item.badge}
                  </Badge>
                )}
              </>
            )}
          </a>
        ))}
      </nav>

      {/* AI Assistant Quick Access */}
      {!collapsed && (
        <div className="p-4">
          <div className="p-3 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-primary/30 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-primary" />
              </div>
              <span className="text-sm font-medium text-foreground">IA Copiloto</span>
            </div>
            <p className="text-xs text-muted-foreground mb-3">
              Tenho 3 sugestões para aumentar sua produtividade hoje.
            </p>
            <Button size="sm" className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
              Ver sugestões
            </Button>
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <div className="p-2 border-t border-sidebar-border">
        {bottomItems.map((item) => (
          <a
            key={item.label}
            href={item.href}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-sidebar-accent transition-all",
              collapsed && "justify-center px-2"
            )}
          >
            <item.icon className="h-5 w-5 shrink-0" />
            {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
          </a>
        ))}
      </div>
    </aside>
  )
}
