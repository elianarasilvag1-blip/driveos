import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Lock, Plus, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const FILTERS = ["Todos", "Cat A", "Cat B", "Cat C", "Cat D", "Cat E", "Renovação"];

const GREEN_BTN =
  "flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--ds-electric-green)] text-black shadow-md shadow-[var(--ds-electric-green)]/20 transition-transform hover:scale-105 hover:bg-[var(--ds-electric-green-hover)]";

export function CategoryFilterBar() {
  const [active, setActive] = useState("Cat D");

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => setActive(filter)}
            className={cn(
              "chunky-pill text-sm transition-colors",
              active === filter
                ? "bg-black text-white ring-2 ring-white/10"
                : "bg-[var(--ds-charcoal-deep)] text-white/50 hover:bg-[#262626] hover:text-white/85",
            )}
          >
            {filter}
          </button>
        ))}
        <Link to="/alunos" className={cn(GREEN_BTN, "ml-0.5")} aria-label="Cadastrar aluno">
          <Plus className="h-4 w-4" />
        </Link>
      </div>

      <div className="flex gap-2">
        <button type="button" className={GREEN_BTN} aria-label="Bloquear filtros">
          <Lock className="h-4 w-4" />
        </button>
        <Link to="/connectai" className={GREEN_BTN} aria-label="Configurações">
          <Settings className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
