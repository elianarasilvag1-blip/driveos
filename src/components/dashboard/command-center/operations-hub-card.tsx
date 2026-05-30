import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Car, Check, Pencil, Plus, Share2, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const INSTRUCTORS = [
  { initials: "JS", color: "bg-orange-400" },
  { initials: "MS", color: "bg-pink-400" },
  { initials: "PC", color: "bg-blue-400" },
  { initials: "AL", color: "bg-emerald-500" },
  { initials: "RF", color: "bg-violet-500" },
];

const PLANS = [
  { id: "Teórico", price: "R$ 890" },
  { id: "Simulador", price: "R$ 1.240" },
  { id: "Prático", price: "R$ 2.180" },
];

const PAYMENTS = ["Boleto", "Pix", "Cartão"];

const BARS = [
  { label: "Boleto", value: "R$ 18.420" },
  { label: "Pix", value: "R$ 34.850" },
  { label: "Cartão", value: "R$ 78.590" },
];

const STEPS = ["Data do exame", "Tipo de aula", "Recebimentos"];

function StepCheck({ done }: { done: boolean }) {
  return (
    <div
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-full border-2",
        done
          ? "border-[var(--ds-electric-green)] bg-[var(--ds-electric-green)] text-black"
          : "border-[#3a3a3a] bg-[var(--ds-charcoal-deep)] text-white/30",
      )}
    >
      {done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
    </div>
  );
}

export function OperationsHubCard() {
  const [activePlan, setActivePlan] = useState("Prático");
  const [activePayment, setActivePayment] = useState("Pix");
  const [selectedDay, setSelectedDay] = useState(18);
  const days = Array.from({ length: 30 }, (_, i) => i + 1);

  const selectedPlan = PLANS.find((p) => p.id === activePlan) ?? PLANS[2];

  return (
    <section className="chunky-card-dark overflow-hidden p-6 sm:p-7">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white">
            <Car className="h-5 w-5 text-black" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Frota & operação</p>
            <p className="text-xs text-white/45">12 veículos · monitoramento integrado</p>
          </div>
        </div>

        <div className="-space-x-2.5 flex items-center">
          {INSTRUCTORS.map((ins, i) => (
            <Avatar key={i} className="h-9 w-9 border-2 border-[var(--ds-pilo-black)]">
              <AvatarFallback className={`${ins.color} text-[10px] font-medium text-white`}>
                {ins.initials}
              </AvatarFallback>
            </Avatar>
          ))}
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[var(--ds-pilo-black)] bg-[var(--ds-charcoal)] text-white/70 hover:bg-[#333]"
            aria-label="Adicionar instrutor"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--ds-charcoal-deep)] text-white/60 hover:bg-[var(--ds-charcoal)]"
            aria-label="Editar"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <Link
            to="/aulas-ao-vivo"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--ds-charcoal-deep)] text-white/60 hover:bg-[var(--ds-charcoal)]"
            aria-label="Compartilhar monitoramento"
          >
            <Share2 className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Stepper line */}
      <div className="relative mb-3 grid grid-cols-3">
        <div className="absolute left-[16%] right-[16%] top-3.5 h-0.5 bg-[var(--ds-electric-green)]/35" />
        <div className="absolute left-[16%] top-3.5 h-0.5 w-2/3 bg-[var(--ds-electric-green)]" />
        {STEPS.map((step, i) => (
          <div key={step} className="flex flex-col items-center gap-2">
            <StepCheck done={i < 3} />
            <span className="hidden text-[10px] text-white/40 sm:block">{step}</span>
          </div>
        ))}
      </div>

      {/* Three columns */}
      <div className="mb-6 grid gap-3 md:grid-cols-3">
        {/* Col 1 — calendar */}
        <div className="rounded-[24px] bg-black p-5 sm:p-6">
          <p className="mb-3 text-xs font-medium text-white/50">Data do exame</p>
          <div className="grid grid-cols-7 gap-1">
            {days.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-medium transition-colors",
                  day === selectedDay
                    ? "bg-[var(--ds-electric-green)] font-bold text-black"
                    : "text-white/55 hover:bg-white/10",
                )}
              >
                {day}
              </button>
            ))}
          </div>
        </div>

        {/* Col 2 — plan */}
        <div className="rounded-[24px] bg-black p-5 sm:p-6">
          <p className="mb-3 text-xs font-medium text-white/50">Tipo de aula</p>
          <div className="space-y-2">
            {PLANS.map((plan) => (
              <button
                key={plan.id}
                type="button"
                onClick={() => setActivePlan(plan.id)}
                className={cn(
                  "w-full rounded-full px-4 py-2.5 text-left text-xs font-semibold transition-all",
                  activePlan === plan.id
                    ? "bg-[var(--ds-electric-green)] text-black"
                    : "bg-[var(--ds-charcoal)] text-white/65 hover:bg-[#333]",
                )}
              >
                {plan.id}
              </button>
            ))}
          </div>
          <p className="chunky-display mt-4 text-4xl text-[var(--ds-electric-green)]">{selectedPlan.price}</p>
          <p className="text-xs text-white/45">25 aulas restantes no pacote</p>
        </div>

        {/* Col 3 — active recebimentos */}
        <div className="rounded-[24px] bg-[var(--ds-electric-green)] p-5 text-black sm:p-6">
          <p className="mb-3 text-xs font-semibold text-black/55">Recebimentos</p>
          <div className="mb-4 flex h-24 items-end justify-between gap-2">
            {BARS.map((bar, i) => (
              <div key={bar.label} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-[9px] font-medium text-black/60">{bar.value}</span>
                <div
                  className={cn(
                    "w-full rounded-t-md bg-black/85",
                    i === 0 && "h-10",
                    i === 1 && "h-14",
                    i === 2 && "h-[4.5rem]",
                  )}
                />
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            {PAYMENTS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setActivePayment(m)}
                className={cn(
                  "flex-1 rounded-full py-2 text-[11px] font-semibold transition-colors",
                  activePayment === m
                    ? "bg-black text-white"
                    : "bg-black/15 text-black/70 hover:bg-black/25",
                )}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Footer summary */}
      <div className="relative flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-5">
        <div className="flex flex-wrap gap-8 sm:gap-12">
          <div>
            <p className="text-xs text-white/45">Próximo exame</p>
            <p className="chunky-display mt-1 text-3xl text-white">
              {selectedDay}
              <span className="ml-1 text-base font-bold text-white/50">/ jun</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-white/45">Instrutores</p>
            <p className="chunky-display mt-1 flex items-center gap-2 text-3xl text-white">
              8
              <Users className="h-6 w-6 text-[var(--ds-electric-green)]" strokeWidth={2.5} />
            </p>
          </div>
          <div>
            <p className="text-xs text-white/45">Receita mensal</p>
            <p className="chunky-display mt-1 text-3xl text-white">R$ 78.590</p>
          </div>
          <div>
            <p className="text-xs text-white/45">Forma principal</p>
            <p className="chunky-display mt-1 text-3xl text-white">{activePayment}</p>
          </div>
        </div>

        <button
          type="button"
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[var(--ds-electric-green)] text-black shadow-xl shadow-[var(--ds-electric-green)]/30 transition-transform hover:scale-105"
          aria-label="Confirmar operação"
        >
          <Check className="h-6 w-6" strokeWidth={3} />
        </button>
      </div>
    </section>
  );
}
