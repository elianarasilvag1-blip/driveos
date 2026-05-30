import { Sparkles } from "lucide-react";

type Props = {
  hints: string[];
};

export function AiHints({ hints }: Props) {
  if (!hints.length) return null;

  return (
    <div className="agenda-hints-box rounded-2xl px-4 py-3">
      <div className="agenda-hints-title mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide">
        <Sparkles className="h-3.5 w-3.5" />
        Sugestões
      </div>
      <ul className="agenda-fg space-y-1.5 text-sm">
        {hints.map((h) => (
          <li key={h} className="flex gap-2">
            <span className="agenda-hints-bullet">•</span>
            {h}
          </li>
        ))}
      </ul>
    </div>
  );
}
