import {
  Calendar,
  Car,
  ChevronLeft,
  ChevronRight,
  Layers,
  UserCircle,
  Search,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { AgendaView, ResourceMode } from "./types";
import type { RefInstructor, RefStudent, RefVehicle } from "./types";

type Props = {
  anchor: Date;
  view: AgendaView;
  onViewChange: (v: AgendaView) => void;
  resourceMode: ResourceMode;
  onResourceModeChange: (m: ResourceMode) => void;
  resourceId: string | null;
  onResourceIdChange: (id: string | null) => void;
  search: string;
  onSearchChange: (q: string) => void;
  onToday: () => void;
  onPrev: () => void;
  onNext: () => void;
  instructors: RefInstructor[];
  vehicles: RefVehicle[];
  students: RefStudent[];
  bulkMode: boolean;
  bulkSlotCount: number;
  onBulkModeChange: (on: boolean) => void;
};

export function AgendaToolbar({
  anchor,
  view,
  onViewChange,
  resourceMode,
  onResourceModeChange,
  resourceId,
  onResourceIdChange,
  search,
  onSearchChange,
  onToday,
  onPrev,
  onNext,
  instructors,
  vehicles,
  students,
  bulkMode,
  bulkSlotCount,
  onBulkModeChange,
}: Props) {
  const monthLabel = anchor.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  const viewLabel = view === "month" ? "Mês" : view === "week" ? "Semana" : "Dia";

  return (
    <header className="agenda-toolbar sticky top-0 z-40">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">
        <div className="flex items-center gap-2">
          <Calendar className="agenda-icon-accent h-6 w-6" />
          <span className="agenda-fg text-xl font-medium">Agenda</span>
        </div>

        <Button variant="outline" size="sm" className="rounded-full" onClick={onToday}>
          Hoje
        </Button>
        <div className="flex items-center">
          <Button variant="ghost" size="icon" onClick={onPrev}>
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onNext}>
            <ChevronRight className="h-5 w-5" />
          </Button>
          <span className="agenda-fg min-w-[140px] capitalize text-lg">{monthLabel}</span>
        </div>

        <div className="relative mx-auto flex min-w-[200px] max-w-md flex-1">
          <Search className="agenda-muted absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Pesquisar aluno, instrutor ou veículo…"
            className="agenda-search-input h-10 w-full rounded-full border pl-10 pr-4 text-sm outline-none"
          />
        </div>

        <Button
          type="button"
          variant={bulkMode ? "default" : "outline"}
          size="sm"
          className={cn("rounded-full gap-1.5", bulkMode && "agenda-btn-primary")}
          onClick={() => onBulkModeChange(!bulkMode)}
          title="Selecione vários horários na agenda e agende de uma vez"
        >
          <Layers className="h-4 w-4" />
          Várias aulas
          {bulkSlotCount > 0 && (
            <span className="ml-1 rounded-full bg-black/20 px-1.5 text-xs font-bold">{bulkSlotCount}</span>
          )}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="rounded-full capitalize">
              {viewLabel}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="rounded-xl">
            <DropdownMenuItem onClick={() => onViewChange("day")}>Dia</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onViewChange("week")}>Semana</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onViewChange("month")}>Mês</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="flex rounded-full border border-border p-0.5">
          {(
            [
              { mode: "all" as const, icon: Calendar, label: "Todos" },
              { mode: "instructor" as const, icon: User, label: "Instrutor" },
              { mode: "vehicle" as const, icon: Car, label: "Veículo" },
              { mode: "student" as const, icon: UserCircle, label: "Aluno" },
            ] as const
          ).map(({ mode, icon: Icon, label }) => (
            <button
              key={mode}
              type="button"
              title={label}
              onClick={() => {
                onResourceModeChange(mode);
                onResourceIdChange(null);
              }}
              className={cn(
                "rounded-full p-2 transition-colors",
                resourceMode === mode ? "agenda-mode-active" : "agenda-muted agenda-hover",
              )}
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </div>
      </div>

      {resourceMode !== "all" && (
        <div className="agenda-border-b flex flex-wrap gap-2 px-4 py-2">
          {resourceMode === "instructor" &&
            instructors.map((i) => (
              <button
                key={i.id}
                type="button"
                onClick={() => onResourceIdChange(i.id)}
                className={cn(
                  "rounded-full px-3 py-1 text-sm",
                  resourceId === i.id ? "agenda-pill-selected" : "agenda-pill-inactive",
                )}
              >
                {i.full_name}
              </button>
            ))}
          {resourceMode === "vehicle" &&
            vehicles.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => onResourceIdChange(v.id)}
                className={cn(
                  "rounded-full px-3 py-1 text-sm",
                  resourceId === v.id ? "agenda-pill-selected" : "agenda-pill-inactive",
                )}
              >
                {v.model}
              </button>
            ))}
          {resourceMode === "student" &&
            students.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onResourceIdChange(s.id)}
                className={cn(
                  "rounded-full px-3 py-1 text-sm",
                  resourceId === s.id ? "agenda-pill-selected" : "agenda-pill-inactive",
                )}
              >
                {s.full_name}
              </button>
            ))}
        </div>
      )}
    </header>
  );
}
