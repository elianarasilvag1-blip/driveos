import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Car, Plus, Pencil, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

const INSTRUCTORS = [
  { initials: "JS", color: "bg-orange-400" },
  { initials: "MS", color: "bg-pink-400" },
  { initials: "PC", color: "bg-blue-400" },
  { initials: "AL", color: "bg-green-400" },
];

const PLANS = ["Teórico", "Simulador", "Prático"];
const PAYMENTS = ["Boleto", "Pix", "Cartão"];

export function FleetHeroWidget() {
  const [activePlan, setActivePlan] = useState("Prático");
  const [activePayment, setActivePayment] = useState("Pix");
  const [selectedDay, setSelectedDay] = useState(() => new Date().getDate());

  const days = Array.from({ length: 30 }, (_, i) => i + 1);

  return (
    <section className="overflow-hidden rounded-3xl bg-[var(--ds-electric-green)] p-5 shadow-lg sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20">
              <Car className="h-4 w-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Frota</p>
              <p className="text-xs text-white/60">12 veículos</p>
            </div>
          </div>
          <div className="-space-x-2 ml-2 flex">
            {INSTRUCTORS.map((instructor, i) => (
              <Avatar key={i} className="h-8 w-8 border-2 border-[var(--ds-electric-green)]">
                <AvatarFallback className={`${instructor.color} text-xs text-white`}>
                  {instructor.initials}
                </AvatarFallback>
              </Avatar>
            ))}
            <button
              type="button"
              className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[var(--ds-electric-green)] bg-white/20 text-white"
              aria-label="Adicionar instrutor"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        </div>
        <div className="flex gap-2">
          <Link
            to="/aulas-ao-vivo"
            className="rounded-full bg-black px-4 py-2 text-xs font-semibold text-[var(--ds-electric-green)] transition-colors hover:bg-[var(--ds-pilo-black)]"
          >
            Aulas ao vivo
          </Link>
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            aria-label="Editar"
          >
            <Pencil className="h-4 w-4 text-white" />
          </button>
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            aria-label="Agenda"
          >
            <Calendar className="h-4 w-4 text-white" />
          </button>
        </div>
      </div>

      <div className="relative mb-5">
        <div className="h-0.5 rounded-full bg-white/30">
          <div className="h-0.5 w-3/4 rounded-full bg-white" />
        </div>
        <div className="absolute left-3/4 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-lg" />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-white/10 p-4">
          <p className="mb-3 text-xs text-white/70">Data do Exame</p>
          <div className="grid grid-cols-7 gap-1">
            {days.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-medium transition-all",
                  day === selectedDay
                    ? "bg-black text-[var(--ds-electric-green)]"
                    : "text-white/70 hover:bg-white/10",
                )}
              >
                {day}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white/10 p-4">
          <p className="mb-3 text-xs text-white/70">Tipo de Aula</p>
          <div className="mb-4 space-y-2">
            {PLANS.map((plan) => (
              <button
                key={plan}
                type="button"
                onClick={() => setActivePlan(plan)}
                className={cn(
                  "w-full rounded-lg px-3 py-2 text-xs font-medium transition-all",
                  activePlan === plan
                    ? "bg-white text-black"
                    : "bg-white/10 text-white/70 hover:bg-white/20",
                )}
              >
                {plan}
              </button>
            ))}
          </div>
          <div className="flex items-end gap-1">
            <span className="text-3xl font-bold text-white">25</span>
            <span className="mb-1 text-xs text-white/50">aulas restantes</span>
          </div>
        </div>

        <div className="rounded-2xl bg-white/10 p-4">
          <p className="mb-3 text-xs text-white/70">Recebimentos</p>
          <div className="mb-3 flex h-24 items-end justify-between gap-2">
            <div className="flex flex-1 flex-col items-center gap-1">
              <span className="text-[8px] text-white/60">R$ 8.420</span>
              <div className="h-10 w-full rounded-t-md bg-black/80" />
            </div>
            <div className="flex flex-1 flex-col items-center gap-1">
              <span className="text-[8px] text-white/60">R$ 24.850</span>
              <div className="h-16 w-full rounded-t-md bg-black/80" />
            </div>
            <div className="flex flex-1 flex-col items-center gap-1">
              <span className="text-[8px] text-white/60">R$ 45.320</span>
              <div className="h-24 w-full rounded-t-md bg-black/80" />
            </div>
          </div>
          <div className="flex gap-2">
            {PAYMENTS.map((method) => (
              <button
                key={method}
                type="button"
                onClick={() => setActivePayment(method)}
                className={cn(
                  "flex-1 rounded-lg py-2 text-xs font-medium transition-all",
                  activePayment === method
                    ? "bg-black text-[var(--ds-electric-green)]"
                    : "bg-white/10 text-white/70 hover:bg-white/20",
                )}
              >
                {method}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
