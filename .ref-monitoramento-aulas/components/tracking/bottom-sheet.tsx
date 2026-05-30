"use client"

import { motion, AnimatePresence, useDragControls, PanInfo } from "framer-motion"
import { useRef, useState, useCallback } from "react"
import { 
  ChevronUp, 
  User, 
  GraduationCap, 
  Clock, 
  Gauge, 
  AlertCircle,
  Route,
  Brain,
  Phone,
  Camera,
  MapPin,
  XCircle,
  RotateCcw
} from "lucide-react"

interface LessonDetails {
  student: string
  instructor: string
  vehicle: string
  plate: string
  lessonType: string
  status: string
  timeRemaining: number
  endTime: string
  startTime: string
  metrics: {
    avgSpeed: number
    errors: number
    turns: number
    brakes: number
    routeProgress: number
  }
  aiInsights: string[]
}

interface BottomSheetProps {
  isOpen: boolean
  onToggle: () => void
  lesson: LessonDetails | null
}

export function BottomSheet({ isOpen, onToggle, lesson }: BottomSheetProps) {
  const dragControls = useDragControls()
  const constraintsRef = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState(false)

  const handleDragEnd = useCallback((_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y < -50) {
      setExpanded(true)
    } else if (info.offset.y > 50) {
      setExpanded(false)
    }
  }, [])

  if (!lesson) return null

  return (
    <>
      {/* Backdrop */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/60 backdrop-blur-sm z-40"
            onClick={() => setExpanded(false)}
          />
        )}
      </AnimatePresence>

      {/* Sheet */}
      <motion.div
        ref={constraintsRef}
        initial={{ y: "100%" }}
        animate={{ 
          y: expanded ? "10%" : "calc(100% - 280px)",
        }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
        drag="y"
        dragControls={dragControls}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.1}
        onDragEnd={handleDragEnd}
        className="fixed bottom-0 left-0 right-0 z-50 touch-none"
      >
        <div className="glass rounded-t-3xl border-t border-border overflow-hidden">
          {/* Handle */}
          <div 
            className="flex justify-center pt-3 pb-2 cursor-grab active:cursor-grabbing"
            onPointerDown={(e) => dragControls.start(e)}
          >
            <div className="w-10 h-1 rounded-full bg-muted-foreground/30" />
          </div>

          {/* Header */}
          <div className="px-6 pb-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center glow-green">
                  <GraduationCap className="w-6 h-6 text-accent-foreground" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-foreground">{lesson.student}</h3>
                  <p className="text-sm text-muted-foreground">
                    Instrutor: {lesson.instructor}
                  </p>
                </div>
              </div>
              
              <div className="text-right">
                <div className="flex items-center gap-1 text-2xl font-bold text-accent">
                  <Clock className="w-5 h-5" />
                  {lesson.timeRemaining}
                </div>
                <p className="text-xs text-muted-foreground">min restantes</p>
              </div>
            </div>

            {/* Status Bar */}
            <div className="flex items-center gap-2 p-3 rounded-xl bg-secondary/50 mb-4">
              <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              <span className="text-sm font-medium text-foreground">{lesson.status}</span>
              <span className="text-xs text-muted-foreground">• {lesson.lessonType}</span>
              <div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
                <span>{lesson.vehicle}</span>
                <span className="px-2 py-0.5 rounded bg-muted">{lesson.plate}</span>
              </div>
            </div>

            {/* Progress */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Progresso da rota</span>
                <span className="font-medium text-foreground">{lesson.metrics.routeProgress}%</span>
              </div>
              <div className="h-2 rounded-full bg-secondary overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${lesson.metrics.routeProgress}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="h-full bg-accent rounded-full"
                />
              </div>
            </div>
          </div>

          {/* Expanded Content */}
          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                {/* Metrics Grid */}
                <div className="px-6 pb-4">
                  <h4 className="text-sm font-medium text-muted-foreground mb-3">Métricas ao vivo</h4>
                  <div className="grid grid-cols-4 gap-3">
                    <MetricCard 
                      icon={Gauge} 
                      label="Vel. média" 
                      value={`${lesson.metrics.avgSpeed}`}
                      unit="km/h"
                    />
                    <MetricCard 
                      icon={AlertCircle} 
                      label="Erros" 
                      value={`${lesson.metrics.errors}`}
                      highlight={lesson.metrics.errors > 2}
                    />
                    <MetricCard 
                      icon={RotateCcw} 
                      label="Curvas" 
                      value={`${lesson.metrics.turns}`}
                    />
                    <MetricCard 
                      icon={XCircle} 
                      label="Frenagens" 
                      value={`${lesson.metrics.brakes}`}
                    />
                  </div>
                </div>

                {/* AI Insights */}
                <div className="px-6 pb-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Brain className="w-4 h-4 text-accent" />
                    <h4 className="text-sm font-medium text-muted-foreground">Assistente IA</h4>
                  </div>
                  <div className="space-y-2">
                    {lesson.aiInsights.map((insight, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="p-3 rounded-xl bg-accent/10 border border-accent/20"
                      >
                        <p className="text-sm text-foreground">{insight}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="px-6 pb-8">
                  <h4 className="text-sm font-medium text-muted-foreground mb-3">Ações rápidas</h4>
                  <div className="grid grid-cols-4 gap-3">
                    <ActionButton icon={Phone} label="Ligar" />
                    <ActionButton icon={Camera} label="Câmera" />
                    <ActionButton icon={MapPin} label="Rota" />
                    <ActionButton icon={Route} label="Exame" variant="accent" />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Expand Indicator */}
          <motion.button
            onClick={() => setExpanded(!expanded)}
            className="w-full py-2 flex items-center justify-center text-muted-foreground"
            animate={{ rotate: expanded ? 180 : 0 }}
          >
            <ChevronUp className="w-5 h-5" />
          </motion.button>
        </div>
      </motion.div>
    </>
  )
}

function MetricCard({ 
  icon: Icon, 
  label, 
  value, 
  unit,
  highlight 
}: { 
  icon: typeof Gauge
  label: string
  value: string
  unit?: string
  highlight?: boolean
}) {
  return (
    <div className={`
      p-3 rounded-xl text-center
      ${highlight ? 'bg-destructive/10 border border-destructive/20' : 'bg-secondary/50'}
    `}>
      <Icon className={`w-4 h-4 mx-auto mb-1 ${highlight ? 'text-destructive' : 'text-muted-foreground'}`} />
      <div className={`text-lg font-bold ${highlight ? 'text-destructive' : 'text-foreground'}`}>
        {value}
        {unit && <span className="text-xs font-normal text-muted-foreground ml-0.5">{unit}</span>}
      </div>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  )
}

function ActionButton({ 
  icon: Icon, 
  label,
  variant = "default"
}: { 
  icon: typeof Phone
  label: string
  variant?: "default" | "accent"
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`
        p-3 rounded-xl flex flex-col items-center gap-1.5
        ${variant === "accent" 
          ? 'bg-accent text-accent-foreground' 
          : 'bg-secondary hover:bg-secondary/80'
        }
      `}
    >
      <Icon className="w-5 h-5" />
      <span className="text-xs font-medium">{label}</span>
    </motion.button>
  )
}
