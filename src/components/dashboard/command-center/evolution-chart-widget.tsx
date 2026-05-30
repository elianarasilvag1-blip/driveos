import { useMemo } from "react";
import { TrendingUp, TrendingDown, Target, Clock } from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ReferenceLine,
} from "recharts";
import { cn } from "@/lib/utils";
import { DashboardWidgetCard } from "./global-search";
import { DashboardChartTooltip } from "./chart-tooltip";
import { EVOLUTION_CHART, KPI_STATS } from "./mock-data";
import { DS } from "./palette";

const CHART_COLORS = {
  aprovados: DS.midGray,
  reprovacoes: "#f87171",
  taxa: DS.electricGreen,
  tempo: DS.midGray,
  grid: DS.charcoal,
  axis: DS.midGray,
};

function StatPill({
  label,
  value,
  hint,
  icon: Icon,
  trend,
  light,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: typeof Target;
  trend?: "up" | "down";
  light?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border px-3 py-2.5",
        light ? "border-neutral-200 bg-neutral-50" : "border-[var(--ds-charcoal)] bg-[var(--ds-pilo-black)]",
      )}
    >
      <div
        className={cn(
          "mb-1 flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide",
          light ? "text-neutral-500" : "text-white/45",
        )}
      >
        <Icon className="h-3 w-3" />
        {label}
      </div>
      <div className="flex items-end gap-2">
        <span
          className={cn(
            "text-xl font-bold tabular-nums",
            light ? "text-neutral-900" : "text-white",
          )}
        >
          {value}
        </span>
        {trend && (
          <span
            className={cn(
              "mb-0.5 flex items-center text-[10px] font-medium",
              trend === "up" ? "text-[var(--ds-electric-green)]" : "text-red-500",
            )}
          >
            {trend === "up" ? (
              <TrendingUp className="mr-0.5 h-3 w-3" />
            ) : (
              <TrendingDown className="mr-0.5 h-3 w-3" />
            )}
            {KPI_STATS.approvalRate.delta}%
          </span>
        )}
      </div>
      {hint && (
        <p className={cn("mt-0.5 text-[10px]", light ? "text-neutral-400" : "text-white/35")}>
          {hint}
        </p>
      )}
    </div>
  );
}

export function EvolutionChartWidget() {
  const latest = EVOLUTION_CHART[EVOLUTION_CHART.length - 1];
  const prev = EVOLUTION_CHART[EVOLUTION_CHART.length - 2];

  const taxaDelta = useMemo(
    () => +(latest.taxaAprovacao - prev.taxaAprovacao).toFixed(1),
    [latest, prev],
  );

  return (
    <DashboardWidgetCard
      title="Evolução da Autoescola"
      subtitle="Desempenho em provas, taxa de aprovação e tempo até a CNH"
      icon={<TrendingUp className="h-5 w-5 text-[var(--ds-electric-green)]" />}
      className="col-span-full"
      variant="dark"
    >
      <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <StatPill
          label="Taxa de aprovação"
          value={`${KPI_STATS.approvalRate.value}%`}
          hint={`Meta ${KPI_STATS.approvalRate.target}% · mês atual ${latest.taxaAprovacao.toFixed(1)}%`}
          icon={Target}
          trend={taxaDelta >= 0 ? "up" : "down"}
        />
        <StatPill
          label="Aprovados no mês"
          value={String(latest.aprovados)}
          hint={`${latest.reprovacoes} reprovações`}
          icon={TrendingUp}
        />
        <StatPill
          label="Tempo médio até CNH"
          value={`${latest.tempoMedio}d`}
          hint="dias do início à habilitação"
          icon={Clock}
        />
        <StatPill
          label="Taxa no período"
          value={`${latest.taxaAprovacao.toFixed(1)}%`}
          hint="último mês do gráfico"
          icon={Target}
        />
      </div>

      <div className="h-[320px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={EVOLUTION_CHART}
            margin={{ top: 12, right: 12, left: 4, bottom: 4 }}
            barGap={4}
            barCategoryGap="22%"
          >
            <defs>
              <linearGradient id="dashAprovGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART_COLORS.aprovados} stopOpacity={0.95} />
                <stop offset="100%" stopColor={CHART_COLORS.aprovados} stopOpacity={0.35} />
              </linearGradient>
              <linearGradient id="dashTaxaArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART_COLORS.taxa} stopOpacity={0.35} />
                <stop offset="100%" stopColor={CHART_COLORS.taxa} stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="4 4" vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fill: CHART_COLORS.axis, fontSize: 11, fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
              dy={8}
            />
            <YAxis
              yAxisId="volume"
              tick={{ fill: CHART_COLORS.axis, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={36}
            />
            <YAxis
              yAxisId="percent"
              orientation="right"
              domain={[80, 100]}
              tick={{ fill: CHART_COLORS.axis, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${v}%`}
              width={40}
            />

            <Tooltip content={<DashboardChartTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />

            <Legend
              verticalAlign="top"
              align="right"
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: 11, color: "#737373", paddingBottom: 12 }}
            />

            <ReferenceLine
              yAxisId="percent"
              y={KPI_STATS.approvalRate.target}
              stroke="var(--ds-electric-green)"
              strokeDasharray="6 4"
              strokeOpacity={0.6}
              label={{
                value: `Meta ${KPI_STATS.approvalRate.target}%`,
                position: "insideTopRight",
                fill: "var(--ds-electric-green)",
                fontSize: 10,
              }}
            />

            <Bar
              yAxisId="volume"
              dataKey="aprovados"
              name="Aprovados"
              fill="url(#dashAprovGrad)"
              radius={[6, 6, 0, 0]}
              maxBarSize={28}
            />
            <Bar
              yAxisId="volume"
              dataKey="reprovacoes"
              name="Reprovações"
              fill={CHART_COLORS.reprovacoes}
              fillOpacity={0.85}
              radius={[6, 6, 0, 0]}
              maxBarSize={28}
            />

            <Area
              yAxisId="percent"
              type="monotone"
              dataKey="taxaAprovacao"
              name="Taxa de aprovação"
              stroke="none"
              fill="url(#dashTaxaArea)"
              legendType="none"
            />
            <Line
              yAxisId="percent"
              type="monotone"
              dataKey="taxaAprovacao"
              name="Taxa de aprovação"
              stroke={CHART_COLORS.taxa}
              strokeWidth={3}
              dot={{ r: 4, fill: CHART_COLORS.taxa, strokeWidth: 0 }}
              activeDot={{ r: 6, fill: "#fff", stroke: CHART_COLORS.taxa, strokeWidth: 2 }}
            />
            <Line
              yAxisId="volume"
              type="monotone"
              dataKey="tempoMedio"
              name="Tempo médio (dias)"
              stroke={CHART_COLORS.tempo}
              strokeWidth={2}
              strokeDasharray="6 4"
              dot={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </DashboardWidgetCard>
  );
}
