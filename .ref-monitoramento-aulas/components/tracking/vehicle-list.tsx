"use client"

import { motion } from "framer-motion"
import { Car, User, Clock, AlertTriangle, Pause, Play } from "lucide-react"

interface Vehicle {
  id: string
  plate: string
  model: string
  status: "active" | "paused" | "emergency"
  instructor: string
  student: string
  timeRemaining: number
  endTime: string
  lessonType: string
}

interface VehicleListProps {
  vehicles: Vehicle[]
  selectedVehicle: string | null
  onSelectVehicle: (id: string) => void
}

export function VehicleList({ vehicles, selectedVehicle, onSelectVehicle }: VehicleListProps) {
  const statusConfig = {
    active: {
      label: "Em aula",
      color: "bg-accent",
      textColor: "text-accent",
      icon: Play,
      glow: "glow-green"
    },
    paused: {
      label: "Em pausa",
      color: "bg-warning",
      textColor: "text-warning",
      icon: Pause,
      glow: "glow-yellow"
    },
    emergency: {
      label: "Emergência",
      color: "bg-destructive",
      textColor: "text-destructive",
      icon: AlertTriangle,
      glow: "glow-red"
    }
  }

  return (
    <div className="space-y-2">
      {vehicles.map((vehicle, index) => {
        const isSelected = vehicle.id === selectedVehicle
        const status = statusConfig[vehicle.status]
        const StatusIcon = status.icon

        return (
          <motion.button
            key={vehicle.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => onSelectVehicle(vehicle.id)}
            className={`
              w-full p-4 rounded-xl text-left transition-all duration-200
              ${isSelected 
                ? 'bg-secondary border-2 border-accent ' + status.glow
                : 'bg-card border border-border hover:bg-secondary/50'
              }
            `}
          >
            <div className="flex items-start gap-3">
              {/* Status Indicator */}
              <div className={`
                w-10 h-10 rounded-full flex items-center justify-center shrink-0
                ${status.color}
              `}>
                <Car className="w-5 h-5 text-accent-foreground" />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-foreground">{vehicle.model}</span>
                  <span className="text-xs text-muted-foreground">• {vehicle.plate}</span>
                </div>
                
                <div className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
                  <User className="w-3.5 h-3.5" />
                  <span className="truncate">{vehicle.student}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className={`w-2 h-2 rounded-full ${status.color}`} />
                    <span className={`text-xs font-medium ${status.textColor}`}>
                      {status.label}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{vehicle.timeRemaining} min</span>
                  </div>
                </div>
              </div>

              {/* Time Badge */}
              <div className="text-right shrink-0">
                <div className="text-lg font-bold text-foreground">
                  {vehicle.endTime}
                </div>
                <div className="text-xs text-muted-foreground">término</div>
              </div>
            </div>
          </motion.button>
        )
      })}
    </div>
  )
}
