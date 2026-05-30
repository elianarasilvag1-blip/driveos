"use client"

import { useRef, useEffect, useState, useCallback } from "react"
import { motion } from "framer-motion"
import { Locate, ZoomIn, ZoomOut } from "lucide-react"

interface Vehicle {
  id: string
  lat: number
  lng: number
  heading: number
  status: "active" | "paused" | "emergency"
}

interface VehicleMapProps {
  vehicles: Vehicle[]
  selectedVehicle: string | null
  onSelectVehicle: (id: string) => void
}

export function VehicleMap({ vehicles, selectedVehicle, onSelectVehicle }: VehicleMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(14)
  const [center, setCenter] = useState({ lat: -23.5505, lng: -46.6333 })

  // Simulated map rendering with CSS
  useEffect(() => {
    const selected = vehicles.find(v => v.id === selectedVehicle)
    if (selected) {
      setCenter({ lat: selected.lat, lng: selected.lng })
    }
  }, [selectedVehicle, vehicles])

  const handleZoomIn = useCallback(() => {
    setZoom(prev => Math.min(prev + 1, 18))
  }, [])

  const handleZoomOut = useCallback(() => {
    setZoom(prev => Math.max(prev - 1, 10))
  }, [])

  const handleRecenter = useCallback(() => {
    const selected = vehicles.find(v => v.id === selectedVehicle)
    if (selected) {
      setCenter({ lat: selected.lat, lng: selected.lng })
    }
  }, [selectedVehicle, vehicles])

  return (
    <div className="relative w-full h-full overflow-hidden bg-secondary/50">
      {/* Simulated Map Background */}
      <div 
        ref={mapRef}
        className="absolute inset-0 transition-transform duration-500 ease-out"
        style={{
          backgroundImage: `
            linear-gradient(to right, oklch(0.25 0 0) 1px, transparent 1px),
            linear-gradient(to bottom, oklch(0.25 0 0) 1px, transparent 1px)
          `,
          backgroundSize: `${zoom * 3}px ${zoom * 3}px`,
          transform: `translate(${-center.lng * 10}px, ${center.lat * 10}px)`
        }}
      >
        {/* Street Grid Overlay */}
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(90deg, oklch(0.20 0 0) 2px, transparent 2px),
              linear-gradient(oklch(0.20 0 0) 2px, transparent 2px)
            `,
            backgroundSize: `${zoom * 8}px ${zoom * 12}px`,
            backgroundPosition: "center"
          }}
        />
        
        {/* Main Roads */}
        <div 
          className="absolute top-1/2 left-0 right-0 h-1 bg-muted-foreground/20"
          style={{ transform: 'translateY(-50%)' }}
        />
        <div 
          className="absolute top-0 bottom-0 left-1/2 w-1 bg-muted-foreground/20"
          style={{ transform: 'translateX(-50%)' }}
        />
      </div>

      {/* Vehicle Markers */}
      <div className="absolute inset-0">
        {vehicles.map((vehicle, index) => {
          const isSelected = vehicle.id === selectedVehicle
          const statusColor = {
            active: "bg-accent glow-green",
            paused: "bg-warning glow-yellow",
            emergency: "bg-destructive glow-red"
          }[vehicle.status]

          // Calculate position relative to center
          const x = 50 + (vehicle.lng - center.lng) * 500 * (zoom / 14)
          const y = 50 - (vehicle.lat - center.lat) * 500 * (zoom / 14)

          return (
            <motion.button
              key={vehicle.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ 
                scale: isSelected ? 1.2 : 1, 
                opacity: 1,
                x: `${x}%`,
                y: `${y}%`
              }}
              transition={{ 
                type: "spring", 
                stiffness: 200, 
                damping: 20,
                delay: index * 0.1
              }}
              onClick={() => onSelectVehicle(vehicle.id)}
              className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10`}
              style={{ left: 0, top: 0 }}
            >
              <motion.div
                animate={{ rotate: vehicle.heading }}
                transition={{ type: "spring", stiffness: 100 }}
                className={`
                  relative w-10 h-10 rounded-full flex items-center justify-center
                  ${isSelected ? 'ring-2 ring-foreground ring-offset-2 ring-offset-background' : ''}
                  ${statusColor}
                `}
              >
                {/* Car Icon */}
                <svg 
                  width="24" 
                  height="24" 
                  viewBox="0 0 24 24" 
                  fill="currentColor"
                  className="text-accent-foreground"
                >
                  <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/>
                </svg>

                {/* Pulse Animation for Active */}
                {vehicle.status === "active" && (
                  <motion.div
                    className="absolute inset-0 rounded-full bg-accent/30"
                    animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                )}
              </motion.div>

              {/* Time Badge */}
              {isSelected && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-foreground text-background text-xs font-medium rounded-full whitespace-nowrap"
                >
                  32 min
                </motion.div>
              )}
            </motion.button>
          )
        })}
      </div>

      {/* Map Controls */}
      <div className="absolute right-4 bottom-24 flex flex-col gap-2">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleRecenter}
          className="w-12 h-12 rounded-full bg-foreground text-background flex items-center justify-center shadow-lg"
        >
          <Locate className="w-5 h-5" />
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleZoomIn}
          className="w-10 h-10 rounded-full bg-card border border-border flex items-center justify-center"
        >
          <ZoomIn className="w-4 h-4" />
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleZoomOut}
          className="w-10 h-10 rounded-full bg-card border border-border flex items-center justify-center"
        >
          <ZoomOut className="w-4 h-4" />
        </motion.button>
      </div>

      {/* Gradient Overlay at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent pointer-events-none" />
    </div>
  )
}
