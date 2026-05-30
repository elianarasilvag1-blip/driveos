import { useMemo, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { SEARCH_INDEX, type SearchResult } from "./mock-data";
import { cn } from "@/lib/utils";

function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

export function DashboardGlobalSearch() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const results = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return [];
    return SEARCH_INDEX.filter(
      (r) =>
        normalize(r.name).includes(q) ||
        normalize(r.subtitle).includes(q) ||
        normalize(r.match).includes(q),
    ).slice(0, 6);
  }, [query]);

  return (
    <div className="relative flex-1 max-w-2xl">
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
      <input
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        placeholder="Buscar aluno: nome, celular, CPF, endereço, nome errado..."
        className="h-11 w-full rounded-full border border-white/10 bg-[var(--ds-pilo-black)] pl-11 pr-4 text-sm text-white outline-none placeholder:text-white/40 focus:border-[var(--ds-electric-green)]/50 focus:ring-1 focus:ring-[var(--ds-electric-green)]/30"
      />
      {open && query.trim() && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-[#262626] bg-[#0d0d0d] shadow-2xl">
          {results.length === 0 ? (
            <p className="px-4 py-3 text-sm text-white/50">Nenhum aluno encontrado</p>
          ) : (
            <ul className="max-h-64 overflow-y-auto py-1">
              {results.map((r) => (
                <li key={r.id}>
                  <Link
                    to="/alunos"
                    className="flex flex-col gap-0.5 px-4 py-2.5 transition-colors hover:bg-[var(--ds-charcoal-deep)]"
                    onClick={() => setOpen(false)}
                  >
                    <span className="text-sm font-medium text-white">{r.name}</span>
                    <span className="text-xs text-white/45">
                      {r.subtitle} · via {r.match}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export function DashboardWidgetCard({
  title,
  subtitle,
  icon,
  children,
  className,
  accent,
  variant = "white",
}: {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  children: React.ReactNode;
  className?: string;
  accent?: boolean;
  variant?: "white" | "dark";
}) {
  const isWhite = variant === "white";
  const isDark = variant === "dark";
  return (
    <section
      className={cn(
        "border p-6 sm:p-7 shadow-sm",
        isWhite && "rounded-[28px] border-neutral-200/80 bg-white",
        isDark && "chunky-card-dark shadow-lg shadow-black/20",
        !isWhite && !isDark && "border-[#262626] bg-[var(--ds-pilo-black)]",
        accent && (isWhite ? "border-red-200" : "border-red-500/25"),
        className,
      )}
    >
      <header className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h2
            className={cn(
              "chunky-display text-lg",
              isWhite ? "text-neutral-900" : "text-white",
            )}
          >
            {title}
          </h2>
          {subtitle && (
            <p
              className={cn(
                "mt-0.5 text-xs",
                isWhite ? "text-neutral-500" : "text-white/45",
              )}
            >
              {subtitle}
            </p>
          )}
        </div>
        {icon}
      </header>
      {children}
    </section>
  );
}
