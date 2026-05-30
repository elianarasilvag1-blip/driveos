import { Car, Menu, Search, Bell, Settings, ChevronDown } from "lucide-react";
import { HeaderLiveClock } from "@/components/header-live-clock";

interface TopHeaderProps {
  onMenuClick?: () => void;
  companyName?: string;
  userName?: string;
  userInitials?: string;
}

export function TopHeader({
  onMenuClick,
  companyName = "AutoEscola Pro",
  userName = "Elianara",
  userInitials = "EL",
}: TopHeaderProps) {
  return (
    <header className="relative h-16 bg-card border-b border-border flex items-center justify-between px-4 lg:px-6 shrink-0 z-20">
      <div className="relative flex items-center gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          className="p-2 rounded-lg hover:bg-secondary transition-colors lg:hidden"
          aria-label="Abrir menu"
        >
          <Menu className="w-5 h-5 text-foreground" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-secondary rounded-xl flex items-center justify-center border border-border">
            <Car className="w-5 h-5 text-foreground" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-base font-semibold text-foreground leading-tight">{companyName}</h1>
            <p className="text-xs text-muted-foreground leading-tight">Monitoramento em Tempo Real</p>
          </div>
        </div>

        <div className="hidden lg:block w-px h-8 bg-border ml-2" />

        <nav className="hidden lg:flex items-center gap-1">
          <button
            type="button"
            className="px-3 py-1.5 text-sm font-medium at-nav-active rounded-lg"
          >
            Rastreamento
          </button>
          <button
            type="button"
            className="px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-lg"
          >
            Aulas
          </button>
          <button
            type="button"
            className="px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-lg"
          >
            Relatorios
          </button>
        </nav>
      </div>

      <div className="relative flex-1 max-w-lg mx-4 hidden md:block">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar veiculo, aluno ou instrutor..."
            className="w-full h-10 pl-10 pr-4 bg-secondary border border-border rounded-full text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-border focus:border-border transition-all"
          />
        </div>
      </div>

      <div className="relative flex items-center gap-2">
        <HeaderLiveClock className="hidden sm:block mr-2" />
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 at-live-badge rounded-lg mr-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-foreground opacity-40" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-foreground" />
          </span>
          <span className="text-xs font-medium text-foreground">AO VIVO</span>
        </div>

        <button
          type="button"
          className="p-2.5 rounded-xl hover:bg-secondary transition-colors relative"
          aria-label="Notificacoes"
        >
          <Bell className="w-5 h-5 text-muted-foreground" />
          <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-destructive rounded-full border-2 border-card" />
        </button>
        <button
          type="button"
          className="p-2.5 rounded-xl hover:bg-secondary transition-colors"
          aria-label="Configuracoes"
        >
          <Settings className="w-5 h-5 text-muted-foreground" />
        </button>

        <button
          type="button"
          className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-secondary transition-colors ml-1"
        >
          <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center border border-border">
            <span className="text-xs font-semibold text-foreground">{userInitials}</span>
          </div>
          <div className="hidden lg:block text-left">
            <p className="text-sm font-medium text-foreground leading-tight">{userName}</p>
            <p className="text-xs text-muted-foreground leading-tight">Admin</p>
          </div>
          <ChevronDown className="w-4 h-4 text-muted-foreground hidden lg:block" />
        </button>
      </div>
    </header>
  );
}
