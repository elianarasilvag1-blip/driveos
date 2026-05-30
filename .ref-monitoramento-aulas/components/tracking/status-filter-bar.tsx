"use client"

interface StatusFilterBarProps {
  selected: "all" | "active" | "paused" | "emergency"
  onChange: (status: "all" | "active" | "paused" | "emergency") => void
  counts: {
    all: number
    active: number
    paused: number
    emergency: number
  }
}

const FILTERS = [
  { key: "all" as const, label: "Todos", shortLabel: "Todos" },
  { key: "active" as const, label: "Em aula", shortLabel: "Aula", color: "#4ade80" },
  { key: "paused" as const, label: "Pausa", shortLabel: "Pausa", color: "#facc15" },
  { key: "emergency" as const, label: "Alertas", shortLabel: "Alerta", color: "#ef4444" },
]

export function StatusFilterBar({ selected, onChange, counts }: StatusFilterBarProps) {
  return (
    <div className="flex items-center gap-2">
      {FILTERS.map(filter => {
        const isSelected = selected === filter.key
        const count = counts[filter.key]
        
        return (
          <button
            key={filter.key}
            onClick={() => onChange(filter.key)}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200
              ${isSelected 
                ? "bg-primary/15 text-primary border border-primary/30" 
                : "bg-secondary/50 text-muted-foreground hover:text-foreground hover:bg-secondary border border-transparent"
              }
            `}
          >
            {filter.color && (
              <span 
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: filter.color }}
              />
            )}
            <span className="hidden sm:inline">{filter.label}</span>
            <span className="sm:hidden">{filter.shortLabel}</span>
            <span className={`
              text-xs px-1.5 py-0.5 rounded-md min-w-[20px] text-center
              ${isSelected ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}
            `}>
              {count}
            </span>
          </button>
        )
      })}
    </div>
  )
}
