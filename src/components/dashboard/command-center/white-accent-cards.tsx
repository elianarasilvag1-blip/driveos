import type { ReactNode } from "react";
import { Car, Check, ClipboardList, Pencil, X } from "lucide-react";
import { KPI_STATS } from "./mock-data";

function IconBtn({
  children,
  variant = "muted",
  label,
}: {
  children: ReactNode;
  variant?: "muted" | "success";
  label: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className={
        variant === "success"
          ? "flex h-9 w-9 items-center justify-center rounded-full bg-[var(--ds-electric-green)] hover:bg-[var(--ds-electric-green-hover)]"
          : "flex h-9 w-9 items-center justify-center rounded-full bg-neutral-200/80 hover:bg-neutral-300"
      }
    >
      {children}
    </button>
  );
}

function ConfirmRow() {
  return (
    <div className="flex gap-2">
      <IconBtn label="Dispensar">
        <X className="h-4 w-4 text-neutral-500" />
      </IconBtn>
      <IconBtn label="Confirmar" variant="success">
        <Check className="h-4 w-4 text-black" />
      </IconBtn>
    </div>
  );
}

export function WhiteAccentCards() {
  return (
    <div className="space-y-3">
      <div className="rounded-[24px] bg-neutral-100 p-5 ring-1 ring-black/5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-neutral-200">
              <ClipboardList className="h-5 w-5 text-neutral-600" />
            </div>
            <div>
              <p className="font-semibold text-neutral-900">Exame prático</p>
              <p className="text-xs text-neutral-500">8 alunos agendados</p>
            </div>
          </div>
          <IconBtn label="Editar">
            <Pencil className="h-4 w-4 text-neutral-600" />
          </IconBtn>
        </div>
      </div>

      <div className="rounded-[24px] bg-neutral-100 p-5 ring-1 ring-black/5">
        <p className="text-xs text-neutral-500">Aulas agendadas hoje</p>
        <div className="mt-1 flex items-center justify-between">
          <p className="chunky-display text-4xl text-neutral-900">
            {KPI_STATS.lessonsToday.value}
            <span className="ml-1 text-base font-normal text-neutral-500">aulas</span>
          </p>
          <ConfirmRow />
        </div>
      </div>

      <div className="rounded-[24px] bg-neutral-100 p-5 ring-1 ring-black/5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ecfccb]">
              <Car className="h-5 w-5 text-[var(--ds-electric-green)]" />
            </div>
            <div>
              <p className="font-semibold text-neutral-900">Veículos</p>
              <p className="text-xs text-neutral-500">10 disponíveis</p>
            </div>
          </div>
          <IconBtn label="Editar frota">
            <Pencil className="h-4 w-4 text-neutral-600" />
          </IconBtn>
        </div>
      </div>

      <div className="rounded-[24px] bg-neutral-100 p-5 ring-1 ring-black/5">
        <p className="text-xs text-neutral-500">Aprovações este mês</p>
        <div className="mt-1 flex items-center justify-between">
          <p className="chunky-display text-4xl text-neutral-900">{KPI_STATS.monthlyApprovals.value}</p>
          <ConfirmRow />
        </div>
      </div>
    </div>
  );
}
