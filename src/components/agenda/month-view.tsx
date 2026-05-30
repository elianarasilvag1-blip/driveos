import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { CATEGORY_META, MONTH_DAY_LABELS, MONTH_VISIBLE_EVENTS } from "./constants";
import {
  formatMonthEventTime,
  getMonthGridDays,
  getMonthWeekCount,
  isSameDay,
  isSameMonth,
} from "./utils";
import type { AgendaLesson } from "./types";

type Props = {
  anchor: Date;
  now: Date;
  lessons: AgendaLesson[];
  loading?: boolean;
  onDayClick: (day: Date) => void;
  onLessonClick: (lesson: AgendaLesson) => void;
};

export function MonthView({
  anchor,
  now,
  lessons,
  loading,
  onDayClick,
  onLessonClick,
}: Props) {
  const days = useMemo(() => getMonthGridDays(anchor), [anchor]);
  const weekCount = useMemo(() => getMonthWeekCount(anchor), [anchor]);

  const lessonsByDay = useMemo(() => {
    const map = new Map<string, AgendaLesson[]>();
    for (const lesson of lessons) {
      const d = new Date(lesson.starts_at);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      const list = map.get(key) ?? [];
      list.push(lesson);
      map.set(key, list);
    }
    for (const [, list] of map) {
      list.sort((a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime());
    }
    return map;
  }, [lessons]);

  return (
    <div className="agenda-month min-w-0 flex-1 pr-2 pb-2">
      <div className="agenda-month-header agenda-border-b">
        {MONTH_DAY_LABELS.map((label) => (
          <div
            key={label}
            className="agenda-border-r agenda-muted py-2 text-center text-[11px] font-medium last:border-r-0"
          >
            {label}
          </div>
        ))}
      </div>

      <div
        className="agenda-month-grid"
        style={{ gridTemplateRows: `repeat(${weekCount}, minmax(0, 1fr))` }}
      >
        {days.map((day) => {
          const key = `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`;
          const dayLessons = lessonsByDay.get(key) ?? [];
          const inMonth = isSameMonth(day, anchor);
          const today = isSameDay(day, now);
          const visible = dayLessons.slice(0, MONTH_VISIBLE_EVENTS);
          const hidden = dayLessons.length - visible.length;
          const pending = dayLessons.filter((l) => l.status === "agendada").length;

          return (
            <div
              key={key}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter") onDayClick(day);
              }}
              onClick={(e) => {
                if ((e.target as HTMLElement).closest("[data-agenda-lesson]")) return;
                onDayClick(day);
              }}
              className={cn(
                "agenda-month-cell agenda-border cursor-pointer border-b border-r p-0 last:border-r-0",
                !inMonth && "agenda-month-cell--muted",
                today && "agenda-month-cell--today",
              )}
            >
              <div className="agenda-month-cell-inner p-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDayClick(day);
                  }}
                  className={cn(
                    "agenda-month-date mb-0.5 ml-auto flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full text-sm font-medium",
                    today && "agenda-month-date--today",
                    !inMonth && "agenda-muted",
                    inMonth && !today && "agenda-fg",
                  )}
                >
                  {day.getDate()}
                </button>

                <div className="agenda-month-events space-y-0.5">
                  {pending > 0 && inMonth && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDayClick(day);
                      }}
                      className="agenda-month-summary mb-0.5 w-full truncate rounded-md px-1.5 py-0.5 text-left text-[11px] font-medium"
                    >
                      {pending} {pending === 1 ? "aula agendada" : "aulas agendadas"}
                    </button>
                  )}

                  {visible.map((lesson) => {
                    const start = new Date(lesson.starts_at);
                    const cat = CATEGORY_META[lesson.category];
                    const cancelled = lesson.status === "cancelada" || lesson.status === "falta";

                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        data-agenda-lesson
                        onClick={(e) => {
                          e.stopPropagation();
                          onLessonClick(lesson);
                        }}
                        className={cn(
                          "relative z-10 flex w-full max-w-full items-center gap-1 truncate rounded px-1 py-0.5 text-left text-[11px] agenda-hover",
                          cancelled && "opacity-50 line-through",
                        )}
                        title={`${lesson.student_name} — ${lesson.instructor_name ?? ""}`}
                      >
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span className="agenda-fg shrink-0 font-medium">
                          {formatMonthEventTime(start)}
                        </span>
                        <span className="agenda-fg truncate">{lesson.student_name}</span>
                      </button>
                    );
                  })}

                  {hidden > 0 && (
                    <span className="agenda-fg block truncate px-1 text-[11px] font-medium">
                      +{hidden} mais
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {loading && (
        <p className="agenda-muted shrink-0 py-3 text-center text-sm">Carregando agenda…</p>
      )}
    </div>
  );
}
