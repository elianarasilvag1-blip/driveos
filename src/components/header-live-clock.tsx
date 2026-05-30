import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

function formatClock(now: Date) {
  const time = now.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const date = now
    .toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "short",
    })
    .replace(/\bde\b/g, "De");
  return { time, date };
}

type HeaderLiveClockProps = {
  className?: string;
  variant?: "dark" | "default";
  /** Compacto para canto do dashboard */
  size?: "sm" | "md";
};

export function HeaderLiveClock({
  className,
  variant = "dark",
  size = "md",
}: HeaderLiveClockProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const tick = () => setNow(new Date());
    const id = window.setInterval(tick, 30_000);
    tick();
    return () => window.clearInterval(id);
  }, []);

  const { time, date } = formatClock(now);
  const compact = size === "sm";

  return (
    <div
      className={cn("shrink-0 text-right tabular-nums leading-none", className)}
      aria-live="polite"
    >
      <p
        className={cn(
          "font-bold tracking-tight",
          compact ? "text-lg" : "text-2xl sm:text-[2rem]",
          variant === "dark" ? "text-[var(--ds-electric-green)]" : "text-[var(--ds-electric-green)]",
        )}
      >
        {time}
      </p>
      <p
        className={cn(
          "capitalize",
          compact ? "mt-0.5 text-[10px] leading-snug" : "mt-1 text-xs sm:text-sm",
          variant === "dark" ? "text-[var(--ds-mid-gray)]" : "text-muted-foreground",
        )}
      >
        {date}
      </p>
    </div>
  );
}
