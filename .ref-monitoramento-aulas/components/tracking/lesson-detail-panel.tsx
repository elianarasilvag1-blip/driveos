"use client"

import { X, Phone, Video, MapPin, Clock, User, GraduationCap, Car, Gauge, AlertCircle, TrendingUp, RotateCcw, Sparkles } from "lucide-react"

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
}

interface LessonDetailPanelProps {
  lesson: LessonDetails | null
  onClose: () => void
}

export function LessonDetailPanel({ lesson, onClose }: LessonDetailPanelProps) {
  if (!lesson) {
    return (
      <div className="h-full flex items-center justify-center bg-card p-8">
        <div className="text-center">
          <div className="w-16 h-16 bg-secondary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Car className="w-8 h-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground">Selecione um veiculo para ver os detalhes da aula</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col bg-card">
      {/* Header */}
      <div className="p-4 lg:p-5 border-b border-border flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            <span className="text-xs font-medium text-primary uppercase tracking-wider">Ao vivo</span>
          </div>
          <h2 className="text-lg font-semibold text-foreground">{lesson.lessonType}</h2>
          <p className="text-sm text-muted-foreground">{lesson.status}</p>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-xl hover:bg-secondary transition-colors"
          aria-label="Fechar painel"
        >
          <X className="w-5 h-5 text-muted-foreground" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Student & Instructor Info */}
        <div className="p-4 lg:p-5 border-b border-border">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-secondary/50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <GraduationCap className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Aluno</p>
                  <p className="text-sm font-medium text-foreground">{lesson.student}</p>
                </div>
              </div>
            </div>
            <div className="p-3 bg-secondary/50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
                  <User className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Instrutor</p>
                  <p className="text-sm font-medium text-foreground">{lesson.instructor}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Vehicle & Time Info */}
        <div className="p-4 lg:p-5 border-b border-border">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Car className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">{lesson.vehicle}</span>
              <span className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-md">
                {lesson.plate}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">{lesson.startTime}</span>
              <span className="text-muted-foreground">-</span>
              <span className="text-sm font-medium text-foreground">{lesson.endTime}</span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Progresso da rota</span>
              <span className="font-semibold text-foreground">{lesson.metrics.routeProgress}%</span>
            </div>
            <div className="h-2.5 bg-secondary rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-primary to-primary/70 rounded-full transition-all duration-500"
                style={{ width: `${lesson.metrics.routeProgress}%` }}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Tempo restante</span>
              <span className="text-sm font-semibold text-primary">{lesson.timeRemaining} min</span>
            </div>
          </div>
        </div>

        {/* Live Metrics */}
        <div className="p-4 lg:p-5 border-b border-border">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <Gauge className="w-4 h-4 text-primary" />
            Metricas em Tempo Real
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <MetricCard
              icon={Gauge}
              label="Velocidade media"
              value={`${lesson.metrics.avgSpeed} km/h`}
            />
            <MetricCard
              icon={AlertCircle}
              label="Erros"
              value={lesson.metrics.errors.toString()}
              variant={lesson.metrics.errors > 3 ? "warning" : "default"}
            />
            <MetricCard
              icon={RotateCcw}
              label="Curvas"
              value={lesson.metrics.turns.toString()}
            />
            <MetricCard
              icon={TrendingUp}
              label="Frenagens"
              value={lesson.metrics.brakes.toString()}
              variant={lesson.metrics.brakes > 5 ? "warning" : "default"}
            />
          </div>
        </div>

        {/* AI Insights */}
        <div className="p-4 lg:p-5 border-b border-border">
          <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Assistente IA</span>
            </div>
            <p className="text-sm text-foreground/80">
              O aluno esta com bom desempenho nas curvas. Recomendo praticar mais as baliza para melhorar a precisao.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="p-4 lg:p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Acoes Rapidas</h3>
          <div className="grid grid-cols-3 gap-3">
            <ActionButton icon={Phone} label="Ligar" />
            <ActionButton icon={Video} label="Camera" />
            <ActionButton icon={MapPin} label="Rota" />
          </div>
        </div>
      </div>
    </div>
  )
}

function MetricCard({ 
  icon: Icon, 
  label, 
  value, 
  variant = "default" 
}: { 
  icon: typeof Gauge
  label: string
  value: string
  variant?: "default" | "warning"
}) {
  return (
    <div className={`
      p-3 rounded-xl border transition-all
      ${variant === "warning" 
        ? "bg-destructive/10 border-destructive/30" 
        : "bg-secondary/50 border-transparent"
      }
    `}>
      <div className="flex items-center gap-2 mb-1.5">
        <Icon className={`w-4 h-4 ${variant === "warning" ? "text-destructive" : "text-muted-foreground"}`} />
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <p className={`text-xl font-bold ${variant === "warning" ? "text-destructive" : "text-foreground"}`}>
        {value}
      </p>
    </div>
  )
}

function ActionButton({ icon: Icon, label }: { icon: typeof Phone; label: string }) {
  return (
    <button className="flex flex-col items-center gap-2 p-3 rounded-xl bg-secondary/50 hover:bg-primary/10 hover:border-primary/30 border border-transparent transition-all">
      <Icon className="w-5 h-5 text-foreground" />
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
    </button>
  )
}
