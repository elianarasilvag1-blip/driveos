"use client"

import { useState } from "react"
import {
  User,
  Phone,
  CalendarDays,
  Flag,
  RefreshCw,
  Edit2,
  Trash2,
  Check,
  MoreVertical,
  Clock,
  AlertTriangle,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface Task {
  id: string
  title: string
  student?: string
  dueDate: string
  dueTime: string
  priority: "high" | "medium" | "low"
  recurrence?: string
  status: "pending" | "completed" | "overdue"
}

const tasks: Task[] = [
  {
    id: "1",
    title: "Ligar para aluno João",
    student: "João Silva",
    dueDate: "Hoje",
    dueTime: "14:00",
    priority: "high",
    recurrence: "Única",
    status: "pending",
  },
  {
    id: "2",
    title: "Agendar exame prático",
    student: "Maria Santos",
    dueDate: "Hoje",
    dueTime: "16:00",
    priority: "high",
    status: "pending",
  },
  {
    id: "3",
    title: "Revisar documentação",
    student: "Carlos Oliveira",
    dueDate: "Amanhã",
    dueTime: "09:00",
    priority: "medium",
    recurrence: "Semanal",
    status: "pending",
  },
  {
    id: "4",
    title: "Cobrar mensalidade atrasada",
    student: "Ana Costa",
    dueDate: "Ontem",
    dueTime: "10:00",
    priority: "high",
    status: "overdue",
  },
  {
    id: "5",
    title: "Enviar certificado",
    student: "Pedro Lima",
    dueDate: "Hoje",
    dueTime: "11:00",
    priority: "low",
    status: "completed",
  },
]

const priorityConfig = {
  high: { label: "Alta", color: "text-[#ef4444]", bg: "bg-[#ef4444]/10", border: "border-[#ef4444]/30" },
  medium: { label: "Média", color: "text-[#facc15]", bg: "bg-[#facc15]/10", border: "border-[#facc15]/30" },
  low: { label: "Baixa", color: "text-[#3b82f6]", bg: "bg-[#3b82f6]/10", border: "border-[#3b82f6]/30" },
}

const statusConfig = {
  pending: { label: "Pendente", color: "text-[#facc15]", bg: "bg-[#facc15]/10" },
  completed: { label: "Concluída", color: "text-[#22c55e]", bg: "bg-[#22c55e]/10" },
  overdue: { label: "Atrasada", color: "text-[#ef4444]", bg: "bg-[#ef4444]/10" },
}

export function TaskList() {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null)

  const handleDeleteClick = (taskId: string) => {
    setTaskToDelete(taskId)
    setDeleteDialogOpen(true)
  }

  const handleConfirmDelete = () => {
    // In a real app, delete the task here
    setDeleteDialogOpen(false)
    setTaskToDelete(null)
  }

  return (
    <>
      <div className="space-y-3">
        {tasks.map((task) => {
          const priority = priorityConfig[task.priority]
          const status = statusConfig[task.status]

          return (
            <Card
              key={task.id}
              className={`p-4 bg-card border-border hover:border-primary/30 transition-all group ${
                task.status === "overdue" ? "border-l-2 border-l-[#ef4444]" : ""
              } ${task.status === "completed" ? "opacity-60" : ""}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  {/* Title and Status */}
                  <div className="flex items-center gap-2 mb-2">
                    {task.status === "overdue" && (
                      <AlertTriangle className="h-4 w-4 text-[#ef4444] shrink-0" />
                    )}
                    <h4
                      className={`font-medium text-foreground truncate ${
                        task.status === "completed" ? "line-through" : ""
                      }`}
                    >
                      {task.title}
                    </h4>
                  </div>

                  {/* Details */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                    {task.student && (
                      <div className="flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5" />
                        <span>{task.student}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      <span>
                        {task.dueDate} {task.dueTime}
                      </span>
                    </div>
                    {task.recurrence && (
                      <div className="flex items-center gap-1.5">
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>{task.recurrence}</span>
                      </div>
                    )}
                  </div>

                  {/* Badges */}
                  <div className="flex items-center gap-2 mt-3">
                    <Badge
                      variant="outline"
                      className={`${priority.bg} ${priority.color} ${priority.border} text-xs`}
                    >
                      <Flag className="h-3 w-3 mr-1" />
                      {priority.label}
                    </Badge>
                    <Badge variant="outline" className={`${status.bg} ${status.color} text-xs`}>
                      {status.label}
                    </Badge>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-[#22c55e] hover:bg-[#22c55e]/10"
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10"
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-[#ef4444] hover:bg-[#ef4444]/10"
                    onClick={() => handleDeleteClick(task.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">
              Deseja realmente excluir esta tarefa?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Esta ação não pode ser desfeita. A tarefa será permanentemente removida do sistema.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border hover:bg-secondary">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-[#ef4444] text-white hover:bg-[#ef4444]/90"
            >
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
