"use client"

import { Car, Clock, User, GraduationCap, AlertTriangle } from "lucide-react"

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

interface VehicleSidebarProps {
  vehicles: Vehicle[]
  selectedVehicle: string | null
  onSelectVehicle: (id: string) => void
}

const STATUS_CONFIG = {
  active: {
    label: "Em aula",
    color: "bg-status-active",
    textColor: "text-status-active",
  },
  paused: {
    label: "Pausa",
    color: "bg-status-paused",
    textColor: "text-status-paused",
  },
  emergency: {
    label: "Alerta",
    color: "bg-status-emergency",
    textColor: "text-status-emergency",
  },
}

export function VehicleSidebar({ vehicles, selectedVehicle, onSelectVehicle }: VehicleSidebarProps) {
  return (
    <div className="h-full flex flex-col bg-card">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <h2 className="text-lg font-semibold text-foreground">Veiculos em Aula</h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          {vehicles.length} veiculos ativos
        </p>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-3 gap-2 p-4 border-b border-border">
        <div className="text-center">
          <div className="text-2xl font-semibold text-foreground">
            {vehicles.filter(v => v.status === "active").length}
          </div>
          <div className="text-xs text-muted-foreground">Em aula</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-semibold text-foreground">
            {vehicles.filter(v => v.status === "paused").length}
          </div>
          <div className="text-xs text-muted-foreground">Pausados</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-semibold text-status-emergency">
            {vehicles.filter(v => v.status === "emergency").length}
          </div>
          <div className="text-xs text-muted-foreground">Alertas</div>
        </div>
      </div>

      {/* Vehicle List */}
      <div className="flex-1 overflow-y-auto">
        {vehicles.map((vehicle) => {
          const isSelected = vehicle.id === selectedVehicle
          const status = STATUS_CONFIG[vehicle.status]

          return (
            <button
              key={vehicle.id}
              onClick={() => onSelectVehicle(vehicle.id)}
              className={`
                w-full p-4 text-left border-b border-border transition-colors
                ${isSelected 
                  ? "bg-secondary" 
                  : "hover:bg-secondary/50"
                }
              `}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${status.color}`} />
                  <span className="font-medium text-foreground">
                    {vehicle.model}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {vehicle.plate}
                  </span>
                </div>
                {vehicle.status === "emergency" && (
                  <AlertTriangle className="w-4 h-4 text-status-emergency" />
                )}
              </div>

              <div className="space-y-1.5 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{vehicle.student}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <User className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{vehicle.instructor}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Termina {vehicle.endTime}</span>
                  </div>
                  {vehicle.timeRemaining > 0 && (
                    <span className={`text-xs font-medium ${status.textColor}`}>
                      {vehicle.timeRemaining} min
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-2 pt-2 border-t border-border">
                <span className="text-xs text-muted-foreground">
                  {vehicle.lessonType}
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
