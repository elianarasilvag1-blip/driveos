"use client"

import { motion } from "framer-motion"
import { Play, Pause, AlertTriangle } from "lucide-react"

type Status = "all" | "active" | "paused" | "emergency"

interface StatusFilterProps {
  selected: Status
  onChange: (status: Status) => void
  counts: {
    all: number
    active: number
    paused: number
    emergency: number
  }
}

export function StatusFilter({ selected, onChange, counts }: StatusFilterProps) {
  const filters: { value: Status; label: string; icon?: typeof Play; color?: string }[] = [
    { value: "all", label: "Todos" },
    { value: "active", label: "Em aula", icon: Play, color: "bg-accent text-accent-foreground" },
    { value: "paused", label: "Em pausa", icon: Pause, color: "bg-warning text-warning-foreground" },
    { value: "emergency", label: "Emergência", icon: AlertTriangle, color: "bg-destructive text-destructive-foreground" },
  ]

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
      {filters.map((filter) => {
        const isSelected = selected === filter.value
        const count = counts[filter.value]
        const Icon = filter.icon

        return (
          <motion.button
            key={filter.value}
            onClick={() => onChange(filter.value)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`
              relative flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium
              whitespace-nowrap transition-colors shrink-0
              ${isSelected 
                ? 'bg-foreground text-background' 
                : 'bg-secondary text-foreground hover:bg-secondary/80'
              }
            `}
          >
            {Icon && (
              <span className={`w-5 h-5 rounded-full flex items-center justify-center ${filter.color}`}>
                <Icon className="w-3 h-3" />
              </span>
            )}
            <span>{filter.label}</span>
            <span className={`
              px-1.5 py-0.5 rounded-full text-xs
              ${isSelected ? 'bg-background/20' : 'bg-muted'}
            `}>
              {count}
            </span>
          </motion.button>
        )
      })}
    </div>
  )
}
