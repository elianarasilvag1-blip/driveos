import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Activity, TrendingUp, TrendingDown, Wallet, Users, GraduationCap,
  AlertTriangle, Sparkles, Target, Trophy, ChevronRight, Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar, Legend, PieChart, Pie, Cell,
} from "recharts";
import {
  type Period, brl, pct, periodRange, previousRange, deltaPct, lastNMonths,
} from "@/lib/analytics";
import { cn } from "@/lib/utils";

type Tx = { id: string; type: "receita" | "despesa"; status: string; amount: number; due_date: string; paid_at: string | null; category_id: string | null };
type Student = { id: string; status: string; created_at: string; contract_value: number | null };
type Lesson = { id: string; status: string; lesson_type: string; instructor_id: string | null; starts_at: string };
type Instructor = { id: string; full_name: string; color: string; active: boolean };

const PERIODS: { id: Period; label: string }[] = [
  { id: "hoje", label: "Hoje" },
  { id: "semana", label: "Semana" },
  { id: "mes", label: "Mês" },
  { id: "ano", label: "Ano" },
];

const GOAL_KEY = "driveos.metas.v1";
type Goals = { faturamento: number; matriculas: number; aprovacao: number };
const defaultGoals: Goals = { faturamento: 50000, matriculas: 30, aprovacao: 85 };

export function IndicadoresPage() {
  const [period, setPeriod] = useState<Period>("mes");
  const [loading, setLoading] = useState(true);
  const [txs, setTxs] = useState<Tx[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [goals, setGoals] = useState<Goals>(() => {
    try { return { ...defaultGoals, ...JSON.parse(localStorage.getItem(GOAL_KEY) || "{}") }; }
    catch { return defaultGoals; }
  });

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [t, s, l, i] = await Promise.all([
        supabase.from("transactions").select("id,type,status,amount,due_date,paid_at,category_id"),
        supabase.from("students").select("id,status,created_at,contract_value"),
        supabase.from("lessons").select("id,status,lesson_type,instructor_id,starts_at"),
        supabase.from("instructors").select("id,full_name,color,active"),
      ]);
      setLoading(false);
      if (t.error || s.error || l.error || i.error) {
        toast.error("Erro ao carregar indicadores");
        return;
      }
      setTxs((t.data ?? []) as Tx[]);
      setStudents((s.data ?? []) as Student[]);
      setLessons((l.data ?? []) as Lesson[]);
      setInstructors((i.data ?? []) as Instructor[]);
    })();
  }, []);

  const range = useMemo(() => periodRange(period), [period]);
  const prev = useMemo(() => previousRange(range), [range]);

  const inRange = (d: string, r: { from: string; to: string } = range) => d >= r.from && d <= r.to;

  const k = useMemo(() => {
    const recCurr = txs.filter((t) => t.type === "receita" && t.status === "pago" && t.paid_at && inRange(t.paid_at)).reduce((a, b) => a + Number(b.amount), 0);
    const recPrev = txs.filter((t) => t.type === "receita" && t.status === "pago" && t.paid_at && inRange(t.paid_at, prev)).reduce((a, b) => a + Number(b.amount), 0);
    const desCurr = txs.filter((t) => t.type === "despesa" && t.status === "pago" && t.paid_at && inRange(t.paid_at)).reduce((a, b) => a + Number(b.amount), 0);
    const desPrev = txs.filter((t) => t.type === "despesa" && t.status === "pago" && t.paid_at && inRange(t.paid_at, prev)).reduce((a, b) => a + Number(b.amount), 0);
    const lucroCurr = recCurr - desCurr;
    const lucroPrev = recPrev - desPrev;
    const today = new Date().toISOString().slice(0, 10);
    const aReceber = txs.filter((t) => t.type === "receita" && t.status === "pendente").reduce((a, b) => a + Number(b.amount), 0);
    const atrasado = txs.filter((t) => t.type === "receita" && t.status === "pendente" && t.due_date < today).reduce((a, b) => a + Number(b.amount), 0);
    const inad = aReceber > 0 ? (atrasado / aReceber) * 100 : 0;
    const novosCurr = students.filter((s) => inRange(s.created_at.slice(0, 10))).length;
    const novosPrev = students.filter((s) => inRange(s.created_at.slice(0, 10), prev)).length;
    const ativos = students.filter((s) => s.status === "matriculado" || s.status === "em_aulas" || s.status === "em_exame").length;
    return {
      faturamento: recCurr, faturamentoDelta: deltaPct(recCurr, recPrev),
      lucro: lucroCurr, lucroDelta: deltaPct(lucroCurr, lucroPrev),
      despesas: desCurr,
      novos: novosCurr, novosDelta: deltaPct(novosCurr, novosPrev),
      ativos, aReceber, atrasado, inad,
      taxaAprov: 87, // placeholder — sem tabela de provas ainda
      crescimento: deltaPct(novosCurr + recCurr / 1000, novosPrev + recPrev / 1000),
    };
  }, [txs, students, range, prev]);

  // 12-month growth chart
  const growth = useMemo(() => {
    const months = lastNMonths(6);
    return months.map((m) => {
      const fat = txs.filter((t) => t.type === "receita" && t.status === "pago" && t.paid_at && t.paid_at >= m.from && t.paid_at <= m.to).reduce((a, b) => a + Number(b.amount), 0);
      const desp = txs.filter((t) => t.type === "despesa" && t.status === "pago" && t.paid_at && t.paid_at >= m.from && t.paid_at <= m.to).reduce((a, b) => a + Number(b.amount), 0);
      const mat = students.filter((s) => s.created_at.slice(0, 10) >= m.from && s.created_at.slice(0, 10) <= m.to).length;
      return { mes: m.label, Faturamento: fat, Despesas: desp, Matrículas: mat };
    });
  }, [txs, students]);

  // Top instrutores
  const topInstr = useMemo(() => {
    const counts = new Map<string, number>();
    for (const l of lessons) if (l.instructor_id) counts.set(l.instructor_id, (counts.get(l.instructor_id) ?? 0) + 1);
    return instructors
      .filter((i) => i.active)
      .map((i) => ({ ...i, aulas: counts.get(i.id) ?? 0 }))
      .sort((a, b) => b.aulas - a.aulas)
      .slice(0, 5);
  }, [lessons, instructors]);

  // Saúde financeira (score 0-100)
  const score = useMemo(() => {
    const marg = k.faturamento > 0 ? Math.max(0, Math.min(40, ((k.lucro / k.faturamento) * 100) * 0.8)) : 0;
    const inadScore = Math.max(0, 30 - k.inad * 0.6);
    const growthScore = Math.max(0, Math.min(30, k.faturamentoDelta * 0.6 + 15));
    return Math.round(marg + inadScore + growthScore);
  }, [k]);

  // Insights
  const insights = useMemo(() => {
    const out: { icon: typeof TrendingUp; tone: string; text: string }[] = [];
    if (k.faturamentoDelta > 0) out.push({ icon: TrendingUp, tone: "primary", text: `Seu faturamento ${k.faturamentoDelta > 0 ? "cresceu" : "caiu"} ${pct(Math.abs(k.faturamentoDelta), 0)} no período.` });
    if (k.inad < 10) out.push({ icon: Activity, tone: "success", text: `Inadimplência sob controle: ${pct(k.inad, 1)} do total a receber.` });
    else out.push({ icon: AlertTriangle, tone: "warning", text: `Atenção: inadimplência em ${pct(k.inad, 1)} — ${brl(k.atrasado)} em atraso.` });
    if (topInstr[0]) out.push({ icon: Trophy, tone: "primary", text: `${topInstr[0].full_name} lidera o ranking com ${topInstr[0].aulas} aulas.` });
    if (k.lucro > 0) out.push({ icon: Wallet, tone: "success", text: `Lucro de ${brl(k.lucro)} no período — margem de ${pct(k.faturamento ? (k.lucro / k.faturamento) * 100 : 0)}.` });
    return out;
  }, [k, topInstr]);

  // Alertas
  const alertas = useMemo(() => {
    const out: { tone: "warning" | "destructive"; text: string }[] = [];
    if (k.faturamentoDelta < -10) out.push({ tone: "destructive", text: `Queda de faturamento de ${pct(Math.abs(k.faturamentoDelta), 0)} vs período anterior` });
    if (k.inad > 15) out.push({ tone: "destructive", text: `Inadimplência alta: ${pct(k.inad)}` });
    if (k.despesas > k.faturamento && k.faturamento > 0) out.push({ tone: "warning", text: "Despesas acima do faturamento no período" });
    if (k.atrasado > 0) out.push({ tone: "warning", text: `${brl(k.atrasado)} em pagamentos atrasados` });
    return out;
  }, [k]);

  const saveGoals = (g: Goals) => {
    localStorage.setItem(GOAL_KEY, JSON.stringify(g));
    setGoals(g);
    toast.success("Metas atualizadas");
  };

  if (loading) {
    return <div className="flex h-[60vh] items-center justify-center"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-6 py-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Indicadores</h1>
          <p className="mt-1 text-sm text-muted-foreground">Acompanhe a performance e crescimento da autoescola.</p>
        </div>
        <div className="flex items-center gap-1 rounded-full border border-border bg-card/60 p-1 backdrop-blur">
          {PERIODS.map((p) => (
            <button
              key={p.id}
              onClick={() => setPeriod(p.id)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-all",
                period === p.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >{p.label}</button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <KpiCard label="Faturamento" value={brl(k.faturamento)} delta={k.faturamentoDelta} icon={Wallet} highlight />
        <KpiCard label="Lucro" value={brl(k.lucro)} delta={k.lucroDelta} icon={TrendingUp} />
        <KpiCard label="Novos Alunos" value={String(k.novos)} delta={k.novosDelta} icon={Users} />
        <KpiCard label="Taxa Aprovação" value={pct(k.taxaAprov, 0)} icon={GraduationCap} hint="placeholder" />
        <KpiCard label="Inadimplência" value={pct(k.inad, 1)} icon={AlertTriangle} negative={k.inad > 10} />
        <KpiCard label="Crescimento" value={pct(k.faturamentoDelta, 0)} icon={Activity} delta={k.faturamentoDelta} />
      </div>

      {/* Charts row */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Crescimento da Autoescola" subtitle="Faturamento, despesas e matrículas — 6 meses" />
          <div className="h-72 px-2 pb-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growth} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gFat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.55} />
                    <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gDesp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-destructive)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--color-destructive)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--color-border)" vertical={false} />
                <XAxis
                  dataKey="mes"
                  stroke="var(--color-muted-foreground)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="var(--color-muted-foreground)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v)}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--color-popover)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                  formatter={(v: number, n: string) => (n === "Matrículas" ? v : brl(v))}
                />
                <Area type="monotone" dataKey="Faturamento" stroke="var(--color-primary)" fill="url(#gFat)" strokeWidth={2} />
                <Area type="monotone" dataKey="Despesas" stroke="var(--color-destructive)" fill="url(#gDesp)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Entradas vs Saídas" subtitle="Mensal" />
          <div className="h-72 px-2 pb-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={growth} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="mes" stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis
                  stroke="var(--color-muted-foreground)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v)}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--color-popover)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                  formatter={(v: number) => brl(v)}
                />
                <Bar dataKey="Faturamento" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Despesas" fill="var(--color-destructive)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Row 3: Top Instrutores + Saúde + Insights */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader title="Top Instrutores" subtitle="Ranking por aulas realizadas" icon={Trophy} />
          <div className="space-y-2 p-4 pt-0">
            {topInstr.length === 0 && <EmptyHint text="Cadastre instrutores para ver o ranking." />}
            {topInstr.map((i, idx) => (
              <div key={i.id} className="flex items-center gap-3 rounded-xl border border-border bg-surface/50 p-3">
                <div className={cn("flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold",
                  idx === 0 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>{idx + 1}</div>
                <div className="h-2.5 w-2.5 rounded-full" style={{ background: i.color }} />
                <span className="flex-1 truncate text-sm font-medium">{i.full_name}</span>
                <span className="text-xs text-muted-foreground">{i.aulas} aulas</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Saúde Financeira" subtitle="Score baseado em margem, inadimplência e crescimento" icon={Activity} />
          <div className="flex flex-col items-center p-6 pt-0">
            <div className="relative">
              <ScoreRing value={score} />
            </div>
            <div className="mt-4 w-full space-y-2 text-[12px]">
              <Bullet ok={k.lucro > 0} text={k.lucro > 0 ? "Lucro saudável" : "Lucro negativo"} />
              <Bullet ok={k.inad < 10} text={k.inad < 10 ? "Inadimplência controlada" : `Inadimplência em ${pct(k.inad, 1)}`} />
              <Bullet ok={k.despesas < k.faturamento * 0.7} text="Despesas equilibradas" />
            </div>
          </div>
        </Card>

        <Card className="border-primary/30 bg-gradient-surface">
          <CardHeader title="ConnectAI Insights" subtitle="Análise automática do período" icon={Sparkles} />
          <div className="space-y-2 p-4 pt-0">
            {insights.map((i, idx) => (
              <div key={idx} className="flex items-start gap-2.5 rounded-xl border border-border bg-card/60 p-3">
                <i.icon className={cn("mt-0.5 h-4 w-4 shrink-0",
                  i.tone === "primary" && "text-primary",
                  i.tone === "success" && "text-success",
                  i.tone === "warning" && "text-warning")} />
                <p className="text-[13px] leading-snug">{i.text}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Row 4: Metas + Alertas + Operacional */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader title="Metas" subtitle="Acompanhe seus objetivos do mês" icon={Target}
            action={<GoalsDialog goals={goals} onSave={saveGoals} />} />
          <div className="space-y-4 p-4 pt-0">
            <GoalBar label="Faturamento" current={k.faturamento} goal={goals.faturamento} format={brl} />
            <GoalBar label="Matrículas" current={k.novos} goal={goals.matriculas} format={(v) => String(v)} />
            <GoalBar label="Aprovação" current={k.taxaAprov} goal={goals.aprovacao} format={(v) => pct(v, 0)} />
          </div>
        </Card>

        <Card>
          <CardHeader title="Alertas" subtitle="Pontos que merecem atenção" icon={AlertTriangle} />
          <div className="space-y-2 p-4 pt-0">
            {alertas.length === 0 && <EmptyHint text="Nenhum alerta no momento. 🎉" />}
            {alertas.map((a, i) => (
              <div key={i} className={cn(
                "flex items-start gap-2.5 rounded-xl border p-3 text-[13px]",
                a.tone === "destructive" ? "border-destructive/30 bg-destructive/10 text-destructive" : "border-warning/30 bg-warning/10 text-warning",
              )}>
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                {a.text}
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Performance Operacional" subtitle="Volumes em tempo real" icon={Activity} />
          <div className="grid grid-cols-2 gap-2 p-4 pt-0">
            <MiniStat label="Aulas realizadas" value={lessons.filter((l) => l.status === "realizada").length} />
            <MiniStat label="Aulas agendadas" value={lessons.filter((l) => l.status === "agendada").length} />
            <MiniStat label="Alunos ativos" value={k.ativos} />
            <MiniStat label="Em exame" value={students.filter((s) => s.status === "em_exame").length} />
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ---------- subcomponents ---------- */

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("rounded-2xl border border-border bg-card/60 backdrop-blur", className)}>{children}</div>;
}

function CardHeader({ title, subtitle, icon: Icon, action }: { title: string; subtitle?: string; icon?: typeof Activity; action?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 p-4 pb-3">
      <div className="flex items-start gap-2.5 min-w-0">
        {Icon && <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary"><Icon className="h-3.5 w-3.5" /></div>}
        <div className="min-w-0">
          <h3 className="text-[14px] font-semibold leading-tight">{title}</h3>
          {subtitle && <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

function KpiCard({ label, value, delta, icon: Icon, highlight, negative, hint }: {
  label: string; value: string; delta?: number; icon: typeof Wallet; highlight?: boolean; negative?: boolean; hint?: string;
}) {
  const up = (delta ?? 0) >= 0;
  return (
    <div className={cn(
      "group relative overflow-hidden rounded-2xl border bg-card/60 p-4 backdrop-blur transition-all hover:border-border-strong",
      highlight ? "border-primary/30" : "border-border",
    )}>
      <div className="flex items-center justify-between">
        <div className={cn("flex h-7 w-7 items-center justify-center rounded-lg",
          highlight ? "bg-primary/15 text-primary" : "bg-surface-elevated text-muted-foreground")}>
          <Icon className="h-3.5 w-3.5" />
        </div>
        {delta !== undefined && (
          <span className={cn("inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-medium",
            up ? "bg-primary/15 text-primary" : "bg-destructive/15 text-destructive")}>
            {up ? <TrendingUp className="h-2.5 w-2.5" /> : <TrendingDown className="h-2.5 w-2.5" />}
            {pct(Math.abs(delta), 0)}
          </span>
        )}
      </div>
      <p className="mt-3 text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={cn("mt-1 text-xl font-semibold tracking-tight tabular-nums",
        negative && "text-destructive")}>{value}</p>
      {hint && <p className="mt-0.5 text-[10px] text-muted-foreground/70">{hint}</p>}
    </div>
  );
}

function ScoreRing({ value }: { value: number }) {
  const r = 56, c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  const color =
    value >= 75
      ? "var(--color-primary)"
      : value >= 50
        ? "var(--color-warning)"
        : "var(--color-destructive)";
  return (
    <div className="relative h-36 w-36">
      <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
        <circle cx="70" cy="70" r={r} fill="none" stroke="var(--color-border)" strokeWidth="10" />
        <circle cx="70" cy="70" r={r} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 600ms ease" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-semibold tabular-nums">{value}</span>
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">/ 100</span>
      </div>
    </div>
  );
}

function Bullet({ ok, text }: { ok: boolean; text: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className={cn("h-1.5 w-1.5 rounded-full", ok ? "bg-success" : "bg-warning")} />
      <span className={ok ? "text-foreground" : "text-muted-foreground"}>{text}</span>
    </div>
  );
}

function GoalBar({ label, current, goal, format }: { label: string; current: number; goal: number; format: (n: number) => string }) {
  const p = Math.min(100, goal > 0 ? (current / goal) * 100 : 0);
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-[12px] font-medium">{label}</span>
        <span className="text-[11px] tabular-nums text-muted-foreground">{format(current)} / {format(goal)}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-gradient-to-r from-primary to-primary-glow transition-all" style={{ width: `${p}%` }} />
      </div>
      <div className="mt-1 text-right text-[10px] text-muted-foreground tabular-nums">{p.toFixed(0)}%</div>
    </div>
  );
}

function GoalsDialog({ goals, onSave }: { goals: Goals; onSave: (g: Goals) => void }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Goals>(goals);
  useEffect(() => setDraft(goals), [goals, open]);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="h-7 text-[11px] text-muted-foreground hover:text-foreground">
          Editar <ChevronRight className="ml-0.5 h-3 w-3" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader><DialogTitle>Definir Metas</DialogTitle></DialogHeader>
        <div className="space-y-3 py-2">
          <div><Label>Faturamento (R$)</Label><Input type="number" value={draft.faturamento} onChange={(e) => setDraft({ ...draft, faturamento: Number(e.target.value) })} /></div>
          <div><Label>Matrículas</Label><Input type="number" value={draft.matriculas} onChange={(e) => setDraft({ ...draft, matriculas: Number(e.target.value) })} /></div>
          <div><Label>Aprovação (%)</Label><Input type="number" value={draft.aprovacao} onChange={(e) => setDraft({ ...draft, aprovacao: Number(e.target.value) })} /></div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
          <Button onClick={() => { onSave(draft); setOpen(false); }}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border bg-surface/50 p-3">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 text-lg font-semibold tabular-nums">{value}</p>
    </div>
  );
}

function EmptyHint({ text }: { text: string }) {
  return <p className="rounded-xl border border-dashed border-border p-4 text-center text-[12px] text-muted-foreground">{text}</p>;
}
