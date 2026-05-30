import { cn } from "@/lib/utils";

const SEGMENTS = 6;
const GAP_DEG = 7;
const SEGMENT_ARC = (360 - SEGMENTS * GAP_DEG) / SEGMENTS;

const ACTIVE = "var(--ds-electric-green)";
const TRACK = "var(--ds-charcoal)";

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(cx: number, cy: number, r: number, start: number, end: number) {
  const s = polar(cx, cy, r, end);
  const e = polar(cx, cy, r, start);
  const large = end - start <= 180 ? 0 : 1;
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 0 ${e.x} ${e.y}`;
}

type SegmentedApprovalGaugeProps = {
  value: number;
  size?: number;
  className?: string;
};

export function SegmentedApprovalGauge({
  value,
  size = 88,
  className,
}: SegmentedApprovalGaugeProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const filled = Math.max(0, Math.min(SEGMENTS, Math.round((clamped / 100) * SEGMENTS)));

  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.38;
  const stroke = size * 0.09;

  return (
    <div
      className={cn("relative shrink-0", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Taxa de aprovação ${clamped}%`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        {Array.from({ length: SEGMENTS }, (_, i) => {
          const start = i * (SEGMENT_ARC + GAP_DEG);
          const end = start + SEGMENT_ARC;
          const active = i < filled;
          return (
            <path
              key={i}
              d={arcPath(cx, cy, r, start, end)}
              fill="none"
              stroke={active ? ACTIVE : TRACK}
              strokeWidth={stroke}
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xl font-bold tracking-tight text-white">
          {clamped}
          <sup className="ml-0.5 text-[11px] font-semibold text-white/90">%</sup>
        </span>
      </div>
    </div>
  );
}
