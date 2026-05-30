"use client"

import { Car, Menu, Search, Bell, Settings, ChevronDown } from "lucide-react"

interface TopHeaderProps {
  onMenuClick?: () => void
}

export function TopHeader({ onMenuClick }: TopHeaderProps) {
  return (
    <header className="relative h-16 bg-card/80 backdrop-blur-lg border-b border-border flex items-center justify-between px-4 lg:px-6 shrink-0 z-20">
      {/* Background gradient glow */}
      <div className="absolute inset-0 bg-gradient-glow opacity-50 pointer-events-none" />
      
      {/* Left side */}
      <div className="relative flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-lg hover:bg-secondary transition-colors lg:hidden"
          aria-label="Abrir menu"
        >
          <Menu className="w-5 h-5 text-foreground" />
        </button>
        
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center glow-green">
            <Car className="w-5 h-5 text-primary-foreground" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-base font-semibold text-foreground leading-tight">AutoEscola Pro</h1>
            <p className="text-xs text-muted-foreground leading-tight">Monitoramento em Tempo Real</p>
          </div>
        </div>

        {/* Divider */}
        <div className="hidden lg:block w-px h-8 bg-border ml-2" />
        
        {/* Quick nav */}
        <nav className="hidden lg:flex items-center gap-1">
          <button className="px-3 py-1.5 text-sm font-medium text-primary bg-primary/10 rounded-lg">
            Rastreamento
          </button>
          <button className="px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-lg">
            Aulas
          </button>
          <button className="px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-lg">
            Relatorios
          </button>
        </nav>
      </div>

      {/* Center - Search */}
      <div className="relative flex-1 max-w-lg mx-4 hidden md:block">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar veiculo, aluno ou instrutor..."
            className="w-full h-10 pl-10 pr-4 bg-secondary/80 backdrop-blur border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
          />
        </div>
      </div>

      {/* Right side */}
      <div className="relative flex items-center gap-2">
        {/* Live indicator */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-lg mr-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
          </span>
          <span className="text-xs font-medium text-primary">AO VIVO</span>
        </div>
        
        <button 
          className="p-2.5 rounded-xl hover:bg-secondary transition-colors relative"
          aria-label="Notificacoes"
        >
          <Bell className="w-5 h-5 text-muted-foreground" />
          <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-destructive rounded-full border-2 border-card" />
        </button>
        <button 
          className="p-2.5 rounded-xl hover:bg-secondary transition-colors"
          aria-label="Configuracoes"
        >
          <Settings className="w-5 h-5 text-muted-foreground" />
        </button>
        
        {/* User menu */}
        <button className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-secondary transition-colors ml-1">
          <div className="w-8 h-8 bg-gradient-to-br from-primary to-primary/60 rounded-lg flex items-center justify-center">
            <span className="text-xs font-semibold text-primary-foreground">EL</span>
          </div>
          <div className="hidden lg:block text-left">
            <p className="text-sm font-medium text-foreground leading-tight">Elianara</p>
            <p className="text-xs text-muted-foreground leading-tight">Admin</p>
          </div>
          <ChevronDown className="w-4 h-4 text-muted-foreground hidden lg:block" />
        </button>
      </div>
    </header>
  )
}
