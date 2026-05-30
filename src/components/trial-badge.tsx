import { Link } from "@tanstack/react-router";
import { Sparkles, Clock } from "lucide-react";

export function TrialBadge({ plan, trialEndsAt }: { plan: string; trialEndsAt: string }) {
  if (plan !== "trial") {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-medium text-primary">
        <Sparkles className="h-3 w-3" /> Plano {plan}
      </div>
    );
  }
  const ms = new Date(trialEndsAt).getTime() - Date.now();
  const days = Math.max(0, Math.ceil(ms / (1000 * 60 * 60 * 24)));
  const expired = days <= 0;
  return (
    <Link
      to="/planos"
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition-all ${
        expired
          ? "border-destructive/40 bg-destructive/15 text-destructive"
          : "border-primary/25 bg-primary/10 text-primary hover:bg-primary/15"
      }`}
    >
      <Clock className="h-3 w-3" />
      {expired ? "Trial expirado — assinar" : `Trial: ${days} ${days === 1 ? "dia" : "dias"} restantes`}
    </Link>
  );
}
