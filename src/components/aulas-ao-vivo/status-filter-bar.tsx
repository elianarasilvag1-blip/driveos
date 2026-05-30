import type { FilterStatus } from "./types";

interface StatusFilterBarProps {
  selected: FilterStatus;
  onChange: (status: FilterStatus) => void;
  counts: {
    all: number;
    active: number;
    paused: number;
    emergency: number;
  };
}

const FILTERS = [
  { key: "all" as const, label: "Todos", shortLabel: "Todos" },
  { key: "active" as const, label: "Em aula", shortLabel: "Aula", color: "#4ade80" },
  { key: "paused" as const, label: "Pausa", shortLabel: "Pausa", color: "#facc15" },
  { key: "emergency" as const, label: "Alertas", shortLabel: "Alerta", color: "#ef4444" },
];

export function StatusFilterBar({ selected, onChange, counts }: StatusFilterBarProps) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto">
      {FILTERS.map((filter) => {
        const isSelected = selected === filter.key;
        const count = counts[filter.key];

        return (
          <button
            key={filter.key}
            type="button"
            onClick={() => onChange(filter.key)}
            className={`
              flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-sm transition-colors
              ${isSelected ? "at-filter-pill-active" : "at-filter-pill-inactive"}
            `}
          >
            {filter.color && !isSelected && (
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: filter.color }}
                aria-hidden
              />
            )}
            <span className={isSelected ? "font-semibold" : "font-medium"}>
              <span className="hidden sm:inline">{filter.label}</span>
              <span className="sm:hidden">{filter.shortLabel}</span>
            </span>
            <span
              className={`
                flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-xs leading-none
                ${isSelected ? "at-filter-badge-active" : "at-filter-badge-inactive"}
              `}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
