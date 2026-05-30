import { AGENDA_END_HOUR, AGENDA_START_HOUR } from "./constants";
import { topPxForTime } from "./utils";

type Props = {
  now: Date;
  show: boolean;
};

export function CurrentTimeIndicator({ now, show }: Props) {
  if (!show) return null;

  const h = now.getHours() + now.getMinutes() / 60;
  if (h < AGENDA_START_HOUR || h >= AGENDA_END_HOUR) return null;

  const top = topPxForTime(now);

  return (
    <div
      className="agenda-now-line pointer-events-none absolute left-0 right-0 z-40 flex items-center"
      style={{ top }}
      aria-label={`Horário atual: ${now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`}
    >
      <span className="agenda-now-dot shrink-0" />
      <span className="agenda-now-bar h-[3px] flex-1" />
    </div>
  );
}
