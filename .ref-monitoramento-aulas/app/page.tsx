"use client"

import { useState, useMemo } from "react"
import { TopHeader } from "@/components/tracking/top-header"
import { VehicleSidebar } from "@/components/tracking/vehicle-sidebar"
import { MapView } from "@/components/tracking/map-view"
import { LessonDetailPanel } from "@/components/tracking/lesson-detail-panel"
import { StatusFilterBar } from "@/components/tracking/status-filter-bar"
import { PanelLeftClose, PanelLeftOpen } from "lucide-react"

// Mock data
const mockVehicles = [
  {
    id: "1",
    plate: "ABC-1234",
    model: "HB20",
    status: "active" as const,
    instructor: "Joao Silva",
    student: "Carlos Mendes",
    timeRemaining: 32,
    endTime: "14:45",
    lessonType: "Pratica em percurso",
    lat: -23.5505,
    lng: -46.6333,
    heading: 45,
  },
  {
    id: "2",
    plate: "DEF-5678",
    model: "Onix",
    status: "active" as const,
    instructor: "Maria Santos",
    student: "Ana Paula",
    timeRemaining: 18,
    endTime: "14:31",
    lessonType: "Baliza",
    lat: -23.5525,
    lng: -46.6353,
    heading: 90,
  },
  {
    id: "3",
    plate: "GHI-9012",
    model: "Gol",
    status: "paused" as const,
    instructor: "Pedro Costa",
    student: "Lucas Oliveira",
    timeRemaining: 45,
    endTime: "15:00",
    lessonType: "Aula noturna",
    lat: -23.5485,
    lng: -46.6313,
    heading: 180,
  },
  {
    id: "4",
    plate: "JKL-3456",
    model: "Argo",
    status: "emergency" as const,
    instructor: "Fernanda Lima",
    student: "Bruno Souza",
    timeRemaining: 0,
    endTime: "--:--",
    lessonType: "Simulado DETRAN",
    lat: -23.5545,
    lng: -46.6373,
    heading: 270,
  },
  {
    id: "5",
    plate: "MNO-7890",
    model: "Mobi",
    status: "active" as const,
    instructor: "Ricardo Alves",
    student: "Juliana Ferreira",
    timeRemaining: 52,
    endTime: "15:15",
    lessonType: "Pratica em percurso",
    lat: -23.5465,
    lng: -46.6293,
    heading: 135,
  },
]

const mockLessonDetails = {
  student: "Carlos Mendes",
  instructor: "Joao Silva",
  vehicle: "HB20",
  plate: "ABC-1234",
  lessonType: "Pratica em percurso",
  status: "Em baliza",
  timeRemaining: 32,
  endTime: "14:45",
  startTime: "13:45",
  metrics: {
    avgSpeed: 28,
    errors: 2,
    turns: 8,
    brakes: 5,
    routeProgress: 68,
  },
}

type FilterStatus = "all" | "active" | "paused" | "emergency"

export default function TrackingPage() {
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>("1")
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all")
  const [showSidebar, setShowSidebar] = useState(true)
  const [showDetailPanel, setShowDetailPanel] = useState(true)

  const filteredVehicles = useMemo(() => {
    if (statusFilter === "all") return mockVehicles
    return mockVehicles.filter(v => v.status === statusFilter)
  }, [statusFilter])

  const statusCounts = useMemo(() => ({
    all: mockVehicles.length,
    active: mockVehicles.filter(v => v.status === "active").length,
    paused: mockVehicles.filter(v => v.status === "paused").length,
    emergency: mockVehicles.filter(v => v.status === "emergency").length,
  }), [])

  const selectedLessonDetails = selectedVehicle ? mockLessonDetails : null

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Top Header */}
      <TopHeader onMenuClick={() => setShowSidebar(!showSidebar)} />

      {/* Filter Bar */}
      <div className="h-14 bg-card border-b border-border flex items-center justify-between px-4">
        <StatusFilterBar
          selected={statusFilter}
          onChange={setStatusFilter}
          counts={statusCounts}
        />
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSidebar(!showSidebar)}
            className="hidden lg:flex items-center gap-2 px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            {showSidebar ? (
              <>
                <PanelLeftClose className="w-4 h-4" />
                <span>Ocultar lista</span>
              </>
            ) : (
              <>
                <PanelLeftOpen className="w-4 h-4" />
                <span>Mostrar lista</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Vehicle List (hidden on mobile) */}
        {showSidebar && (
          <div className="hidden lg:block w-80 shrink-0 border-r border-border overflow-hidden">
            <VehicleSidebar
              vehicles={filteredVehicles}
              selectedVehicle={selectedVehicle}
              onSelectVehicle={setSelectedVehicle}
            />
          </div>
        )}

        {/* Map */}
        <div className="flex-1 relative">
          <MapView
            vehicles={filteredVehicles}
            selectedVehicle={selectedVehicle}
            onSelectVehicle={setSelectedVehicle}
          />
        </div>

        {/* Right Panel - Lesson Details (hidden on smaller screens) */}
        {showDetailPanel && selectedVehicle && (
          <div className="w-96 shrink-0 border-l border-border overflow-hidden hidden xl:block">
            <LessonDetailPanel
              lesson={selectedLessonDetails}
              onClose={() => setShowDetailPanel(false)}
            />
          </div>
        )}
      </div>

      {/* Mobile Bottom Sheet */}
      {selectedVehicle && (
        <div className="xl:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border rounded-t-2xl shadow-lg max-h-[60vh] overflow-y-auto z-50">
          <div className="sticky top-0 bg-card pt-3 pb-2">
            <div className="w-12 h-1 bg-border rounded-full mx-auto" />
          </div>
          <div className="px-4 pb-4">
            <LessonDetailPanel
              lesson={selectedLessonDetails}
              onClose={() => setSelectedVehicle(null)}
            />
          </div>
        </div>
      )}
    </div>
  )
}
