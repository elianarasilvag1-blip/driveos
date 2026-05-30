"use client"

import { useEffect, useState } from "react"
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet"
import L from "leaflet"
import { Layers } from "lucide-react"
import "leaflet/dist/leaflet.css"

interface Vehicle {
  id: string
  lat: number
  lng: number
  heading: number
  status: "active" | "paused" | "emergency"
  plate: string
  model: string
  student: string
  instructor: string
  timeRemaining?: number
}

interface MapViewProps {
  vehicles: Vehicle[]
  selectedVehicle: string | null
  onSelectVehicle: (id: string) => void
  center?: [number, number]
}

const STATUS_COLORS = {
  active: "#4ade80",
  paused: "#facc15",
  emergency: "#ef4444",
}

// Car icon SVG (top-down view like Uber)
function createVehicleIcon(status: "active" | "paused" | "emergency", isSelected: boolean, heading: number) {
  const color = STATUS_COLORS[status]
  const size = isSelected ? 52 : 44
  
  // Car top-down SVG
  const carSvg = `
    <svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- Shadow -->
      <ellipse cx="24" cy="44" rx="16" ry="3" fill="rgba(0,0,0,0.2)"/>
      
      <!-- Car body -->
      <g transform="rotate(${heading}, 24, 22)">
        <!-- Main body -->
        <rect x="14" y="8" width="20" height="32" rx="6" fill="#1a1a1a" stroke="${color}" stroke-width="2"/>
        
        <!-- Windshield (front) -->
        <rect x="16" y="10" width="16" height="8" rx="2" fill="#2a2a2a"/>
        
        <!-- Rear window -->
        <rect x="16" y="30" width="16" height="6" rx="2" fill="#2a2a2a"/>
        
        <!-- Side windows -->
        <rect x="16" y="19" width="16" height="10" rx="1" fill="#333333"/>
        
        <!-- Headlights -->
        <rect x="17" y="7" width="4" height="2" rx="1" fill="${isSelected ? '#fff' : color}"/>
        <rect x="27" y="7" width="4" height="2" rx="1" fill="${isSelected ? '#fff' : color}"/>
        
        <!-- Taillights -->
        <rect x="17" y="39" width="4" height="2" rx="1" fill="#ef4444"/>
        <rect x="27" y="39" width="4" height="2" rx="1" fill="#ef4444"/>
        
        <!-- Side mirrors -->
        <rect x="11" y="16" width="3" height="4" rx="1" fill="#1a1a1a" stroke="${color}" stroke-width="1"/>
        <rect x="34" y="16" width="3" height="4" rx="1" fill="#1a1a1a" stroke="${color}" stroke-width="1"/>
        
        ${isSelected ? `
          <!-- Selected indicator glow -->
          <rect x="14" y="8" width="20" height="32" rx="6" fill="none" stroke="${color}" stroke-width="3" opacity="0.5"/>
        ` : ''}
      </g>
    </svg>
  `
  
  return L.divIcon({
    className: "vehicle-marker",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: carSvg,
  })
}

// Component to handle map interactions
function MapController({ 
  selectedVehicle, 
  vehicles 
}: { 
  selectedVehicle: string | null
  vehicles: Vehicle[] 
}) {
  const map = useMap()
  
  useEffect(() => {
    if (selectedVehicle) {
      const vehicle = vehicles.find(v => v.id === selectedVehicle)
      if (vehicle) {
        map.flyTo([vehicle.lat, vehicle.lng], 16, { duration: 1 })
      }
    }
  }, [selectedVehicle, vehicles, map])
  
  return null
}

export function MapView({ 
  vehicles, 
  selectedVehicle, 
  onSelectVehicle,
  center = [-23.5505, -46.6333] 
}: MapViewProps) {
  const [mapStyle, setMapStyle] = useState<"dark" | "satellite">("dark")
  const [mapReady, setMapReady] = useState(false)

  useEffect(() => {
    setMapReady(true)
  }, [])

  // Dark style map like Uber
  const tileUrl = mapStyle === "dark"
    ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
    : "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"

  if (!mapReady) {
    return (
      <div className="w-full h-full bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-muted-foreground">Carregando mapa...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-full">
      {/* Green gradient glow at top */}
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-glow pointer-events-none z-10" />
      
      <MapContainer
        center={center}
        zoom={14}
        className="w-full h-full z-0"
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer url={tileUrl} />
        <MapController selectedVehicle={selectedVehicle} vehicles={vehicles} />
        
        {vehicles.map((vehicle) => {
          const isSelected = vehicle.id === selectedVehicle
          return (
            <Marker
              key={vehicle.id}
              position={[vehicle.lat, vehicle.lng]}
              icon={createVehicleIcon(vehicle.status, isSelected, vehicle.heading)}
              eventHandlers={{
                click: () => onSelectVehicle(vehicle.id),
              }}
            >
              <Popup>
                <div className="p-3 min-w-[200px]">
                  <div className="flex items-center gap-2 mb-2">
                    <span 
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: STATUS_COLORS[vehicle.status] }}
                    />
                    <span className="font-semibold text-sm">{vehicle.model}</span>
                    <span className="text-xs px-1.5 py-0.5 bg-secondary rounded">{vehicle.plate}</span>
                  </div>
                  <div className="space-y-1 text-xs">
                    <p><span className="text-muted-foreground">Aluno:</span> {vehicle.student}</p>
                    <p><span className="text-muted-foreground">Instrutor:</span> {vehicle.instructor}</p>
                    {vehicle.timeRemaining !== undefined && (
                      <p className="text-primary font-medium mt-2">
                        {vehicle.timeRemaining} min restantes
                      </p>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>
      
      {/* Custom Controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2 z-[1000]">
        <button
          onClick={() => setMapStyle(prev => prev === "dark" ? "satellite" : "dark")}
          className="w-10 h-10 bg-card/90 backdrop-blur rounded-lg border border-border shadow-lg flex items-center justify-center hover:bg-card transition-colors"
          aria-label="Alternar estilo do mapa"
        >
          <Layers className="w-5 h-5 text-foreground" />
        </button>
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-card/90 backdrop-blur rounded-xl border border-border shadow-lg p-4 z-[1000]">
        <p className="text-xs font-medium text-foreground mb-3">Status dos Veiculos</p>
        <div className="flex flex-col gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: STATUS_COLORS.active }} />
            <span className="text-muted-foreground">Em aula</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: STATUS_COLORS.paused }} />
            <span className="text-muted-foreground">Pausa</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: STATUS_COLORS.emergency }} />
            <span className="text-muted-foreground">Alerta</span>
          </div>
        </div>
      </div>

      {/* Vehicle count badge */}
      <div className="absolute top-4 left-4 bg-card/90 backdrop-blur rounded-xl border border-border shadow-lg px-4 py-2 z-[1000]">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-sm font-medium text-foreground">{vehicles.length}</span>
            <span className="text-xs text-muted-foreground">veiculos ativos</span>
          </div>
        </div>
      </div>
    </div>
  )
}
