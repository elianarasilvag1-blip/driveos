import { useState } from "react";
import {
  MessageCircle,
  CreditCard,
  GraduationCap,
  FileCheck,
  Car,
  Radio,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { KPI_STATS } from "./mock-data";

type ToggleItem = {
  id: string;
  title: string;
  value: string;
  icon: typeof Car;
  iconBg: string;
  defaultOn: boolean;
};

const ITEMS: ToggleItem[] = [
  {
    id: "detran",
    title: "DETRAN",
    value: "3 sync",
    icon: FileCheck,
    iconBg: "bg-blue-500",
    defaultOn: true,
  },
  {
    id: "whatsapp",
    title: "WhatsApp",
    value: "1.2k msgs",
    icon: MessageCircle,
    iconBg: "bg-emerald-500",
    defaultOn: true,
  },
  {
    id: "cobranca",
    title: "Cobrança auto",
    value: "R$ 24.8k",
    icon: CreditCard,
    iconBg: "bg-violet-500",
    defaultOn: false,
  },
  {
    id: "portal",
    title: "Portal aluno",
    value: `${KPI_STATS.totalStudents.value}`,
    icon: GraduationCap,
    iconBg: "bg-amber-500",
    defaultOn: true,
  },
  {
    id: "frota",
    title: "Frota GPS",
    value: "12 online",
    icon: Car,
    iconBg: "bg-rose-500",
    defaultOn: true,
  },
  {
    id: "live",
    title: "Aulas ao vivo",
    value: "4 ativas",
    icon: Radio,
    iconBg: "bg-[var(--ds-electric-green)]",
    defaultOn: true,
  },
];

function LimeToggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className={cn(
        "relative h-7 w-12 shrink-0 rounded-full transition-colors",
        on ? "bg-[var(--ds-electric-green)]" : "bg-neutral-200",
      )}
    >
      <span
        className={cn(
          "absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-transform",
          on ? "left-6" : "left-1",
        )}
      />
    </button>
  );
}

export function SubscriptionToggleCards() {
  const [toggles, setToggles] = useState(() =>
    Object.fromEntries(ITEMS.map((i) => [i.id, i.defaultOn])),
  );

  return (
    <div className="space-y-3">
      {ITEMS.map((item) => (
        <div
          key={item.id}
          className="flex items-center justify-between gap-3 rounded-[24px] bg-neutral-100 p-5 ring-1 ring-black/5"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white",
                item.iconBg,
              )}
            >
              <item.icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold text-neutral-900">{item.title}</p>
              <p className="chunky-display text-3xl text-neutral-900">{item.value}</p>
            </div>
          </div>
          <LimeToggle
            on={toggles[item.id] ?? false}
            onChange={(v) => setToggles((prev) => ({ ...prev, [item.id]: v }))}
          />
        </div>
      ))}
    </div>
  );
}
