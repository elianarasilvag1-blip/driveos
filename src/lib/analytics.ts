// Shared analytics helpers for Indicadores and Relatórios

export type Period = "hoje" | "semana" | "mes" | "ano" | "custom";

export const brl = (n: number) =>
  (n ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const pct = (n: number, digits = 1) =>
  `${(n ?? 0).toFixed(digits)}%`;

export function periodRange(p: Period, custom?: { from: string; to: string }): { from: string; to: string; label: string } {
  const now = new Date();
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const start = new Date(now);
  if (p === "hoje") {
    return { from: iso(start), to: iso(start), label: "Hoje" };
  }
  if (p === "semana") {
    const day = start.getDay();
    const monday = new Date(start);
    monday.setDate(start.getDate() - ((day + 6) % 7));
    return { from: iso(monday), to: iso(start), label: "Esta semana" };
  }
  if (p === "ano") {
    const first = new Date(now.getFullYear(), 0, 1);
    return { from: iso(first), to: iso(start), label: "Este ano" };
  }
  if (p === "custom" && custom) {
    return { from: custom.from, to: custom.to, label: `${custom.from} → ${custom.to}` };
  }
  // mes (default)
  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  return { from: iso(first), to: iso(start), label: "Este mês" };
}

export function previousRange(r: { from: string; to: string }) {
  const f = new Date(r.from);
  const t = new Date(r.to);
  const days = Math.max(1, Math.round((t.getTime() - f.getTime()) / 86400000) + 1);
  const prevTo = new Date(f); prevTo.setDate(prevTo.getDate() - 1);
  const prevFrom = new Date(prevTo); prevFrom.setDate(prevFrom.getDate() - days + 1);
  return { from: prevFrom.toISOString().slice(0, 10), to: prevTo.toISOString().slice(0, 10) };
}

export function deltaPct(curr: number, prev: number): number {
  if (!prev) return curr ? 100 : 0;
  return ((curr - prev) / prev) * 100;
}

export function monthLabel(d: Date) {
  return d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");
}

export function lastNMonths(n: number): { key: string; label: string; from: string; to: string }[] {
  const out: { key: string; label: string; from: string; to: string }[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const first = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const last = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
    out.push({
      key: `${first.getFullYear()}-${String(first.getMonth() + 1).padStart(2, "0")}`,
      label: monthLabel(first),
      from: first.toISOString().slice(0, 10),
      to: last.toISOString().slice(0, 10),
    });
  }
  return out;
}
