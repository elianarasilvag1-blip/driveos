import { Link } from "@tanstack/react-router";
import { Pencil, FileText, Calendar, GraduationCap, Users } from "lucide-react";

const ITEMS = [
  { label: "DETRAN", sub: "Integração", icon: FileText, color: "bg-blue-500", to: "/connectai" as const },
  { label: "Agenda", sub: "Sincronizar", icon: Calendar, color: "bg-emerald-600", to: "/agenda" as const },
  { label: "Cursos", sub: "Online", icon: GraduationCap, color: "bg-amber-500", to: "/connectai" as const },
  { label: "Alunos", sub: "Portal", icon: Users, color: "bg-violet-500", to: "/alunos" as const },
  { label: "Relatórios", sub: "Exportar", icon: FileText, color: "bg-rose-500", to: "/relatorios" as const },
];

export function IntegrationNavRow() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {ITEMS.map((item) => (
        <Link key={item.label} to={item.to} className="group">
          <div className="chunky-card-dark h-full p-5 transition-colors group-hover:ring-1 group-hover:ring-white/10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.color}`}>
                  <item.icon className="h-4 w-4 text-white" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-white">{item.label}</p>
                  <p className="truncate text-[10px] text-white/45">{item.sub}</p>
                </div>
              </div>
              <Pencil className="h-3.5 w-3.5 shrink-0 text-white/30 group-hover:text-white/60" />
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
