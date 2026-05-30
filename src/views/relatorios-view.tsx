import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  FileBarChart, Download, FileSpreadsheet, FileText, Loader2,
  Wallet, Users, GraduationCap, UserCog, Car, AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import {
  type Period, brl, pct, periodRange, lastNMonths,
} from "@/lib/analytics";
import { exportToExcel, exportToPDF, type ExportColumn } from "@/lib/export";
import { cn } from "@/lib/utils";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend,
} from "recharts";

const PERIODS: { id: Period; label: string }[] = [
  { id: "hoje", label: "Hoje" }, { id: "semana", label: "Semana" }, { id: "mes", label: "Mês" }, { id: "ano", label: "Ano" }, { id: "custom", label: "Personalizado" },
];

const TABS = [
  { id: "financeiro", label: "Financeiro", icon: Wallet },
  { id: "alunos", label: "Alunos", icon: Users },
  { id: "aprovacoes", label: "Aprovações", icon: GraduationCap },
  { id: "instrutores", label: "Instrutores", icon: UserCog },
  { id: "veiculos", label: "Veículos", icon: Car },
  { id: "inadimplencia", label: "Inadimplência", icon: AlertTriangle },
] as const;
type TabId = (typeof TABS)[number]["id"];

type Tx = { id: string; type: "receita" | "despesa"; status: string; amount: number; description: string; due_date: string; paid_at: string | null; student_id: string | null; category_id: string | null };
type Student = { id: string; full_name: string; status: string; created_at: string; enrollment_date: string | null; contract_value: number | null };
type Lesson = { id: string; status: string; lesson_type: string; instructor_id: string | null; vehicle_id: string | null; starts_at: string };
type Instructor = { id: string; full_name: string; active: boolean };
type Vehicle = { id: string; plate: string; model: string; status: string; current_km: number };

export function RelatoriosPage() {
  const [tab, setTab] = useState<TabId>("financeiro");
  const [period, setPeriod] = useState<Period>("mes");
  const [custom, setCustom] = useState({ from: new Date().toISOString().slice(0, 10), to: new Date().toISOString().slice(0, 10) });
  const [loading, setLoading] = useState(true);
  const [txs, setTxs] = useState<Tx[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [t, s, l, i, v] = await Promise.all([
        supabase.from("transactions").select("id,type,status,amount,description,due_date,paid_at,student_id,category_id"),
        supabase.from("students").select("id,full_name,status,created_at,enrollment_date,contract_value"),
        supabase.from("lessons").select("id,status,lesson_type,instructor_id,vehicle_id,starts_at"),
        supabase.from("instructors").select("id,full_name,active"),
        supabase.from("vehicles").select("id,plate,model,status,current_km"),
      ]);
      setLoading(false);
      if (t.error || s.error || l.error || i.error || v.error) return toast.error("Erro ao carregar dados");
      setTxs((t.data ?? []) as Tx[]);
      setStudents((s.data ?? []) as Student[]);
      setLessons((l.data ?? []) as Lesson[]);
      setInstructors((i.data ?? []) as Instructor[]);
      setVehicles((v.data ?? []) as Vehicle[]);
    })();
  }, []);

  const range = useMemo(() => periodRange(period, custom), [period, custom]);
  const inRange = (d: string | null) => !!d && d >= range.from && d <= range.to;
  const instrName = (id: string | null) => instructors.find((i) => i.id === id)?.full_name ?? "—";
  const vehLabel = (id: string | null) => { const v = vehicles.find((x) => x.id === id); return v ? `${v.plate} ${v.model}` : "—"; };
  const studName = (id: string | null) => students.find((x) => x.id === id)?.full_name ?? "—";

  if (loading) return <div className="flex h-[60vh] items-center justify-center"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
            <FileBarChart className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Relatórios</h1>
            <p className="mt-1 text-sm text-muted-foreground">Análise detalhada com exportação profissional.</p>
          </div>
        </div>
      </div>

      {/* Period filter */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card/60 p-2 backdrop-blur">
        <span className="px-2 text-[11px] uppercase tracking-wider text-muted-foreground">Período</span>
        {PERIODS.map((p) => (
          <button key={p.id} onClick={() => setPeriod(p.id)}
            className={cn("rounded-lg px-3 py-1.5 text-[12px] font-medium transition-all",
              period === p.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground")}>
            {p.label}
          </button>
        ))}
        {period === "custom" && (
          <div className="ml-2 flex items-center gap-2">
            <Input type="date" value={custom.from} onChange={(e) => setCustom({ ...custom, from: e.target.value })} className="h-8 w-auto text-[12px]" />
            <span className="text-muted-foreground">→</span>
            <Input type="date" value={custom.to} onChange={(e) => setCustom({ ...custom, to: e.target.value })} className="h-8 w-auto text-[12px]" />
          </div>
        )}
        <span className="ml-auto text-[11px] text-muted-foreground">{range.label} · {range.from} → {range.to}</span>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as TabId)}>
        <TabsList className="h-auto flex-wrap gap-1 bg-card/60 p-1 backdrop-blur">
          {TABS.map((t) => (
            <TabsTrigger key={t.id} value={t.id} className="gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <t.icon className="h-3.5 w-3.5" />{t.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="financeiro" className="mt-4">
          <FinanceiroReport txs={txs} range={range} inRange={inRange} studName={studName} period={range.label} />
        </TabsContent>
        <TabsContent value="alunos" className="mt-4">
          <AlunosReport students={students} range={range} inRange={inRange} period={range.label} />
        </TabsContent>
        <TabsContent value="aprovacoes" className="mt-4">
          <EmptyReport title="Aprovações" description="Cadastre provas em /exames para visualizar taxa de aprovação teórica e prática, ranking por instrutor e evolução por período." />
        </TabsContent>
        <TabsContent value="instrutores" className="mt-4">
          <InstrutoresReport instructors={instructors} lessons={lessons} inRange={inRange} period={range.label} />
        </TabsContent>
        <TabsContent value="veiculos" className="mt-4">
          <VeiculosReport vehicles={vehicles} lessons={lessons} inRange={inRange} vehLabel={vehLabel} period={range.label} />
        </TabsContent>
        <TabsContent value="inadimplencia" className="mt-4">
          <InadimplenciaReport txs={txs} studName={studName} period={range.label} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

/* ---------- shared UI ---------- */

function ReportShell({ title, summary, exportPdf, exportXlsx, children }: {
  title: string;
  summary: { label: string; value: string }[];
  exportPdf: () => void;
  exportXlsx: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="grid flex-1 grid-cols-2 gap-3 md:grid-cols-4">
          {summary.map((s) => (
            <div key={s.label} className="rounded-2xl border border-border bg-card/60 p-3.5 backdrop-blur">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.label}</p>
              <p className="mt-1 text-lg font-semibold tabular-nums">{s.value}</p>
            </div>
          ))}
        </div>
        <div className="ml-3 flex gap-2">
          <Button size="sm" variant="outline" onClick={exportXlsx}><FileSpreadsheet className="mr-1.5 h-3.5 w-3.5" /> Excel</Button>
          <Button size="sm" onClick={exportPdf}><FileText className="mr-1.5 h-3.5 w-3.5" /> PDF</Button>
        </div>
      </div>
      <div className="rounded-2xl border border-border bg-card/60 backdrop-blur">
        <div className="border-b border-border px-4 py-3">
          <h2 className="text-[14px] font-semibold">{title}</h2>
        </div>
        {children}
      </div>
    </div>
  );
}

function Table({ columns, rows }: { columns: ExportColumn[]; rows: Record<string, unknown>[] }) {
  if (!rows.length) return <p className="p-8 text-center text-sm text-muted-foreground">Nenhum registro no período.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[13px]">
        <thead>
          <tr className="border-b border-border text-left text-[11px] uppercase tracking-wider text-muted-foreground">
            {columns.map((c) => <th key={c.key} className="px-4 py-2.5 font-medium">{c.header}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-border/40 hover:bg-accent/30">
              {columns.map((c) => <td key={c.key} className="px-4 py-2.5 tabular-nums">{String(r[c.key] ?? "")}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EmptyReport({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card/40 p-12 text-center">
      <h2 className="text-base font-semibold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

/* ---------- Financeiro ---------- */

function FinanceiroReport({ txs, range, inRange, studName, period }: { txs: Tx[]; range: { from: string; to: string }; inRange: (d: string | null) => boolean; studName: (id: string | null) => string; period: string }) {
  const filtered = txs.filter((t) => inRange(t.paid_at) || inRange(t.due_date));
  const receita = filtered.filter((t) => t.type === "receita" && t.status === "pago").reduce((a, b) => a + Number(b.amount), 0);
  const despesa = filtered.filter((t) => t.type === "despesa" && t.status === "pago").reduce((a, b) => a + Number(b.amount), 0);
  const lucro = receita - despesa;
  const aReceber = filtered.filter((t) => t.type === "receita" && t.status === "pendente").reduce((a, b) => a + Number(b.amount), 0);

  const columns: ExportColumn[] = [
    { header: "Descrição", key: "description" },
    { header: "Tipo", key: "type" },
    { header: "Aluno", key: "student" },
    { header: "Vencimento", key: "due_date" },
    { header: "Pago em", key: "paid_at" },
    { header: "Status", key: "status" },
    { header: "Valor (R$)", key: "amount" },
  ];
  const rows = filtered.map((t) => ({
    description: t.description, type: t.type, student: studName(t.student_id),
    due_date: t.due_date, paid_at: t.paid_at ?? "—", status: t.status,
    amount: Number(t.amount).toFixed(2),
  }));

  const summary = [
    { label: "Faturamento", value: brl(receita) },
    { label: "Despesas", value: brl(despesa) },
    { label: "Lucro", value: brl(lucro) },
    { label: "A receber", value: brl(aReceber) },
  ];

  return (
    <ReportShell title={`Lançamentos · ${rows.length}`} summary={summary}
      exportXlsx={() => exportToExcel("relatorio-financeiro", rows, columns)}
      exportPdf={() => exportToPDF({ filename: "relatorio-financeiro", title: "Relatório Financeiro", subtitle: "Movimentações de receitas e despesas", period, columns, rows, summary })}>
      <Table columns={columns} rows={rows} />
    </ReportShell>
  );
}

/* ---------- Alunos ---------- */

function AlunosReport({ students, range, inRange, period }: { students: Student[]; range: { from: string; to: string }; inRange: (d: string | null) => boolean; period: string }) {
  const novos = students.filter((s) => inRange(s.created_at.slice(0, 10))).length;
  const ativos = students.filter((s) => ["matriculado", "em_aulas", "em_exame"].includes(s.status)).length;
  const conc = students.filter((s) => s.status === "aprovado").length;
  const des = students.filter((s) => s.status === "desistente").length;

  const months = lastNMonths(6);
  const chartData = months.map((m) => ({
    mes: m.label,
    Novos: students.filter((s) => s.created_at.slice(0, 10) >= m.from && s.created_at.slice(0, 10) <= m.to).length,
  }));

  const columns: ExportColumn[] = [
    { header: "Nome", key: "full_name" }, { header: "Status", key: "status" },
    { header: "Matrícula", key: "enrollment_date" }, { header: "Contrato (R$)", key: "contract_value" },
  ];
  const rows = students.map((s) => ({
    full_name: s.full_name, status: s.status,
    enrollment_date: s.enrollment_date ?? "—",
    contract_value: s.contract_value ? Number(s.contract_value).toFixed(2) : "—",
  }));

  const summary = [
    { label: "Novos no período", value: String(novos) },
    { label: "Ativos", value: String(ativos) },
    { label: "Concluídos", value: String(conc) },
    { label: "Desistências", value: String(des) },
  ];

  return (
    <div className="space-y-4">
      <ReportShell title={`Alunos · ${rows.length}`} summary={summary}
        exportXlsx={() => exportToExcel("relatorio-alunos", rows, columns)}
        exportPdf={() => exportToPDF({ filename: "relatorio-alunos", title: "Relatório de Alunos", subtitle: "Cadastro completo e evolução de matrículas", period, columns, rows, summary })}>
        <div className="h-56 p-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="mes" stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis
                stroke="var(--color-muted-foreground)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--color-popover)",
                  border: "1px solid var(--color-border)",
                  borderRadius: 12,
                  fontSize: 12,
                }}
              />
              <Bar dataKey="Novos" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <Table columns={columns} rows={rows} />
      </ReportShell>
    </div>
  );
}

/* ---------- Instrutores ---------- */

function InstrutoresReport({ instructors, lessons, inRange, period }: { instructors: Instructor[]; lessons: Lesson[]; inRange: (d: string | null) => boolean; period: string }) {
  const data = instructors.map((i) => {
    const ls = lessons.filter((l) => l.instructor_id === i.id && inRange(l.starts_at.slice(0, 10)));
    return {
      full_name: i.full_name,
      ativo: i.active ? "Sim" : "Não",
      aulas: ls.length,
      realizadas: ls.filter((l) => l.status === "realizada").length,
      canceladas: ls.filter((l) => l.status === "cancelada").length,
    };
  }).sort((a, b) => b.aulas - a.aulas);

  const columns: ExportColumn[] = [
    { header: "Instrutor", key: "full_name" }, { header: "Ativo", key: "ativo" },
    { header: "Aulas", key: "aulas" }, { header: "Realizadas", key: "realizadas" }, { header: "Canceladas", key: "canceladas" },
  ];
  const summary = [
    { label: "Total instrutores", value: String(instructors.length) },
    { label: "Ativos", value: String(instructors.filter((i) => i.active).length) },
    { label: "Total aulas", value: String(data.reduce((a, b) => a + b.aulas, 0)) },
    { label: "Top", value: data[0]?.full_name ?? "—" },
  ];

  return (
    <ReportShell title="Performance por instrutor" summary={summary}
      exportXlsx={() => exportToExcel("relatorio-instrutores", data, columns)}
      exportPdf={() => exportToPDF({ filename: "relatorio-instrutores", title: "Relatório de Instrutores", subtitle: "Ranking e desempenho operacional", period, columns, rows: data, summary })}>
      <Table columns={columns} rows={data} />
    </ReportShell>
  );
}

/* ---------- Veículos ---------- */

function VeiculosReport({ vehicles, lessons, inRange, vehLabel, period }: { vehicles: Vehicle[]; lessons: Lesson[]; inRange: (d: string | null) => boolean; vehLabel: (id: string | null) => string; period: string }) {
  const data = vehicles.map((v) => {
    const used = lessons.filter((l) => l.vehicle_id === v.id && inRange(l.starts_at.slice(0, 10))).length;
    return { plate: v.plate, model: v.model, status: v.status, current_km: v.current_km, aulas: used };
  }).sort((a, b) => b.aulas - a.aulas);

  const columns: ExportColumn[] = [
    { header: "Placa", key: "plate" }, { header: "Modelo", key: "model" },
    { header: "Status", key: "status" }, { header: "KM atual", key: "current_km" }, { header: "Aulas no período", key: "aulas" },
  ];
  const summary = [
    { label: "Total veículos", value: String(vehicles.length) },
    { label: "Disponíveis", value: String(vehicles.filter((v) => v.status === "disponivel").length) },
    { label: "Em manutenção", value: String(vehicles.filter((v) => v.status === "manutencao").length) },
    { label: "Mais usado", value: data[0] ? `${data[0].plate}` : "—" },
  ];
  return (
    <ReportShell title="Frota e utilização" summary={summary}
      exportXlsx={() => exportToExcel("relatorio-veiculos", data, columns)}
      exportPdf={() => exportToPDF({ filename: "relatorio-veiculos", title: "Relatório de Veículos", subtitle: "Disponibilidade e utilização da frota", period, columns, rows: data, summary })}>
      <Table columns={columns} rows={data} />
    </ReportShell>
  );
}

/* ---------- Inadimplência ---------- */

function InadimplenciaReport({ txs, studName, period }: { txs: Tx[]; studName: (id: string | null) => string; period: string }) {
  const today = new Date().toISOString().slice(0, 10);
  const atrasadas = txs.filter((t) => t.type === "receita" && t.status === "pendente" && t.due_date < today);
  const totalAberto = txs.filter((t) => t.type === "receita" && t.status === "pendente").reduce((a, b) => a + Number(b.amount), 0);
  const totalAtraso = atrasadas.reduce((a, b) => a + Number(b.amount), 0);
  const taxa = totalAberto > 0 ? (totalAtraso / totalAberto) * 100 : 0;

  const dias = (d: string) => Math.floor((Date.parse(today) - Date.parse(d)) / 86400000);
  const rows = atrasadas.map((t) => ({
    student: studName(t.student_id),
    description: t.description,
    due_date: t.due_date,
    dias_atraso: dias(t.due_date),
    amount: Number(t.amount).toFixed(2),
  })).sort((a, b) => b.dias_atraso - a.dias_atraso);

  const columns: ExportColumn[] = [
    { header: "Aluno", key: "student" }, { header: "Descrição", key: "description" },
    { header: "Venceu em", key: "due_date" }, { header: "Dias em atraso", key: "dias_atraso" }, { header: "Valor (R$)", key: "amount" },
  ];
  const summary = [
    { label: "Total a receber", value: brl(totalAberto) },
    { label: "Em atraso", value: brl(totalAtraso) },
    { label: "Inadimplência", value: pct(taxa, 1) },
    { label: "Casos", value: String(atrasadas.length) },
  ];
  return (
    <ReportShell title={`Inadimplência · ${rows.length} em atraso`} summary={summary}
      exportXlsx={() => exportToExcel("relatorio-inadimplencia", rows, columns)}
      exportPdf={() => exportToPDF({ filename: "relatorio-inadimplencia", title: "Relatório de Inadimplência", subtitle: "Cobranças vencidas e em atraso", period, columns, rows, summary })}>
      <Table columns={columns} rows={rows} />
    </ReportShell>
  );
}
