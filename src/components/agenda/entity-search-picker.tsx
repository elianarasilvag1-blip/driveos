import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Check, Search, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type EntityOption = {
  id: string;
  primary: string;
  secondary?: string;
  searchText?: string;
  leading?: ReactNode;
};

type Props = {
  label: string;
  icon: LucideIcon;
  placeholder: string;
  emptyListMessage?: string;
  emptyOptionsMessage?: string;
  selectedFooter?: (item: EntityOption) => string | null;
  options: EntityOption[];
  value: string | null;
  onChange: (id: string | null) => void;
  disabled?: boolean;
  variant?: "default" | "panel";
  /** Barra em largura total; nome completo visível (ex.: aluno) */
  panelFullWidth?: boolean;
};

export function EntitySearchPicker({
  label,
  icon: Icon,
  placeholder,
  emptyListMessage = "Nenhum resultado encontrado",
  emptyOptionsMessage = "Nada cadastrado no sistema",
  selectedFooter,
  options,
  value,
  onChange,
  disabled,
  variant = "default",
  panelFullWidth = false,
}: Props) {
  const isPanel = variant === "panel";
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  const selected = options.find((o) => o.id === value);

  useEffect(() => {
    if (selected) setQuery(selected.primary);
    else if (!focused) setQuery("");
  }, [selected?.id, selected?.primary, focused]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...options].sort((a, b) => a.primary.localeCompare(b.primary, "pt-BR"));
    if (!q) return sorted;
    return sorted.filter((o) => {
      const hay = `${o.primary} ${o.secondary ?? ""} ${o.searchText ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [options, query]);

  const showList = focused && !disabled && options.length > 0;

  const clearSelection = () => {
    onChange(null);
    setQuery("");
    setFocused(true);
  };

  const pick = (item: EntityOption) => {
    onChange(item.id);
    setQuery(item.primary);
    setFocused(false);
  };

  const searchField = (
    <div className="relative">
      <div
        className={cn(
          isPanel
            ? cn("bp-input-wrap", disabled && "cursor-not-allowed opacity-60", focused && !disabled && "bp-input-wrap--focus")
            : cn(
                "agenda-input-wrap flex items-center gap-2 rounded-2xl border px-3 transition-shadow",
                disabled && "cursor-not-allowed opacity-60",
                focused && !disabled && "agenda-input-wrap--focus",
                selected && !focused && "agenda-chip-active border-transparent",
              ),
        )}
      >
        <Search className={cn("h-4 w-4 shrink-0", isPanel ? "text-[var(--muted-foreground)]" : "agenda-muted")} />
        <input
          type="text"
          disabled={disabled}
          value={query}
          onChange={(e) => {
            const next = e.target.value;
            setQuery(next);
            if (selected && next !== selected.primary) onChange(null);
          }}
          onFocus={() => !disabled && setFocused(true)}
          onBlur={() => window.setTimeout(() => setFocused(false), 180)}
          placeholder={placeholder}
          className={cn(
            isPanel ? "bp-input" : "agenda-input h-12 min-w-0 flex-1 text-sm outline-none disabled:cursor-not-allowed",
          )}
          autoComplete="off"
        />
        {selected && !disabled && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={clearSelection}
            className={cn(
              "shrink-0 rounded-full p-1",
              isPanel ? "text-[var(--muted-foreground)] hover:bg-[var(--secondary)]" : "agenda-muted agenda-hover",
            )}
            title="Limpar seleção"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {showList && (
        <ul
          className={cn(
            isPanel
              ? "bp-dropdown"
              : "agenda-dropdown absolute z-50 mt-1 max-h-52 w-full overflow-y-auto rounded-2xl py-1",
          )}
          role="listbox"
        >
          {filtered.length === 0 ? (
            <li
              className={cn(
                "px-4 py-6 text-center text-sm",
                isPanel ? "text-[var(--muted-foreground)]" : "agenda-muted",
              )}
            >
              {emptyListMessage}
            </li>
          ) : (
            filtered.map((item) => {
              const isSelected = item.id === value;
              return (
                <li key={item.id} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => pick(item)}
                    className={cn(
                      isPanel ? "bp-dropdown-item" : "flex w-full items-center gap-3 px-3 py-2.5 text-left agenda-hover",
                      !isPanel && isSelected && "agenda-chip-active",
                      isPanel && isSelected && "bp-dropdown-item--active",
                    )}
                  >
                    {item.leading}
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block truncate text-sm font-medium",
                          isPanel ? "text-[var(--foreground)]" : "agenda-fg",
                        )}
                      >
                        {item.primary}
                      </span>
                      {item.secondary && (
                        <span
                          className={cn(
                            "block truncate text-xs",
                            isPanel ? "text-[var(--muted-foreground)]" : "agenda-muted",
                          )}
                        >
                          {item.secondary}
                        </span>
                      )}
                    </span>
                    {isSelected && (
                      <Check
                        className="h-4 w-4 shrink-0"
                        style={{ color: isPanel ? "var(--primary)" : "var(--agenda-accent-ink)" }}
                      />
                    )}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );

  if (isPanel) {
    return (
      <div className={cn("bp-card", panelFullWidth && "bp-card--full")}>
        <div className={cn("mb-2 flex gap-3", panelFullWidth ? "items-start" : "items-center")}>
          <div className="bp-card-icon shrink-0">
            <Icon className="h-5 w-5 text-[var(--foreground)]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-[var(--muted-foreground)]">{label}</p>
            <p
              className={cn(
                "font-medium text-[var(--foreground)]",
                panelFullWidth
                  ? "text-base leading-snug break-words"
                  : "truncate text-sm",
              )}
            >
              {selected?.primary ?? "Toque para buscar"}
            </p>
          </div>
        </div>
        {searchField}
        {options.length === 0 && (
          <p className="mt-2 text-center text-xs text-[var(--muted-foreground)]">{emptyOptionsMessage}</p>
        )}
      </div>
    );
  }

  return (
    <section className="space-y-2">
      <p className="agenda-label flex items-center gap-2 text-xs font-semibold uppercase tracking-wide">
        <Icon className="h-3.5 w-3.5" /> {label}
      </p>
      {searchField}
      {selected && !focused && selectedFooter?.(selected) && (
        <p className="agenda-muted flex items-center gap-2 text-xs">
          <Check className="h-3.5 w-3.5" style={{ color: "var(--agenda-accent-ink)" }} />
          {selectedFooter(selected)}
        </p>
      )}
      {options.length === 0 && <p className="agenda-muted text-center text-sm">{emptyOptionsMessage}</p>}
    </section>
  );
}
