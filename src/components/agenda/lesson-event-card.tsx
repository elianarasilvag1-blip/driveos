import { Car, GripVertical, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { CATEGORY_META, STATUS_META } from "./constants";
import { formatTimeRange, heightPxForRange } from "./utils";
import type { AgendaLesson } from "./types";

type Props = {
  lesson: AgendaLesson;
  top: number;
  isLive: boolean;
  onClick: () => void;
  onDragStart?: (e: React.DragEvent) => void;
};

export function LessonEventCard({ lesson, top, isLive, onClick, onDragStart }: Props) {
  const start = new Date(lesson.starts_at);
  const end = new Date(lesson.ends_at);
  const height = heightPxForRange(start, end);
  const cat = CATEGORY_META[lesson.category];
  const status = STATUS_META[lesson.status];
  const cancelled = lesson.status === "cancelada" || lesson.status === "falta";

  return (
    <button
      type="button"
      draggable
      onDragStart={onDragStart}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={cn(
        "group absolute left-1 right-1 z-30 overflow-hidden rounded-xl border border-border/40 border-l-[5px] px-2.5 py-2 text-left shadow-sm transition-shadow",
        cancelled && "opacity-55 line-through",
        isLive && "agenda-lesson-live ring-2",
        status.ring,
      )}
      style={{
        top,
        height,
        borderLeftColor: cat.color,
        backgroundColor: `color-mix(in srgb, ${cat.color} 26%, var(--agenda-bg))`,
      }}
    >
      <div className="flex items-start gap-1">
        <GripVertical className="agenda-lesson-card-muted mt-0.5 h-3.5 w-3.5 shrink-0 opacity-0 group-hover:opacity-100" />
        <div className="min-w-0 flex-1">
          <p className="agenda-lesson-card-text truncate text-[11px] font-semibold">
            {formatTimeRange(start, end)}
          </p>
          {lesson.vehicle_label && (
            <p className="agenda-lesson-card-text mt-0.5 flex items-center gap-1 truncate text-xs font-medium">
              <Car className="h-3 w-3 shrink-0" />
              {lesson.vehicle_label.split(" · ")[0]}
            </p>
          )}
          {lesson.instructor_name && (
            <p className="agenda-lesson-card-muted flex items-center gap-1 truncate text-[11px]">
              <User className="h-3 w-3 shrink-0" />
              {lesson.instructor_name}
            </p>
          )}
          <p className="agenda-lesson-card-text truncate text-xs font-semibold">{lesson.student_name}</p>
        </div>
        <span
          className="mt-1 h-2 w-2 shrink-0 rounded-full"
          style={{ backgroundColor: status.dot }}
          title={status.label}
        />
      </div>
    </button>
  );
}
