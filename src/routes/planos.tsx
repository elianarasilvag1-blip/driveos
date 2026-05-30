import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Zap, Check, ArrowLeft, Sparkles } from "lucide-react";

export const Route = createFileRoute("/planos")({
  component: PlanosPage,
  head: () => ({
    meta: [
      { title: "Planos — DriveOS" },
      { name: "description", content: "Dois planos. Sete dias grátis. Sem cartão." },
    ],
  }),
});

const starter = [
  "Agenda inteligente",
  "Gestão de alunos",
  "Financeiro essencial",
  "Tarefas",
  "Dashboard básico",
  "Controle operacional",
];

const elite = [
  "Tudo do Starter",
  "App do aluno",
  "App do instrutor",
  "Dashboard avançado",
  "Automação",
  "WhatsApp integrado",
  "Relatórios premium",
  "ConnectAI ilimitado",
];

function PlanosPage() {
  return (
    <div className="min-h-screen px-6 py-10 sm:px-10">
      <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Voltar
      </Link>

      <div className="mx-auto mt-16 max-w-5xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-medium text-primary">
          <Sparkles className="h-3 w-3" /> 7 dias grátis em qualquer plano
        </div>
        <h1 className="mt-5 text-5xl font-semibold tracking-tight sm:text-6xl">
          Escolha como quer <span className="text-gradient-primary">crescer.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-[15px] text-muted-foreground">
          Dois planos. Sem cartão para começar. Cancele quando quiser.
        </p>
      </div>

      <div className="mx-auto mt-16 grid max-w-5xl gap-6 lg:grid-cols-2">
        {/* STARTER */}
        <div className="group relative rounded-3xl border border-border bg-card p-8 transition-all hover:border-border-strong">
          <div className="space-y-1.5">
            <h2 className="text-xl font-semibold">Starter</h2>
            <p className="text-sm text-muted-foreground">Ideal para autoescolas que estão começando.</p>
          </div>
          <div className="mt-6 flex items-baseline gap-1">
            <span className="text-5xl font-semibold tracking-tight">R$ 149</span>
            <span className="text-sm text-muted-foreground">/mês</span>
          </div>
          <Button asChild variant="outline" className="mt-6 h-11 w-full border-border-strong">
            <Link to="/signup">Começar agora</Link>
          </Button>
          <div className="my-8 border-t border-border" />
          <ul className="space-y-3 text-[14px]">
            {starter.map((f) => (
              <li key={f} className="flex items-start gap-3">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="text-foreground/85">{f}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* ELITE */}
        <div className="group relative rounded-3xl border border-primary/30 bg-gradient-surface p-8 glow-primary transition-all hover:glow-primary-strong">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2">
            <div className="rounded-full bg-gradient-primary px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-primary-foreground shadow-md">
              Mais escolhido
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-primary">
              <Zap className="h-4 w-4 text-primary-foreground" strokeWidth={2.5} />
            </div>
            <h2 className="text-xl font-semibold">Elite</h2>
          </div>
          <p className="mt-1.5 text-sm text-muted-foreground">A experiência completa para autoescolas modernas.</p>
          <div className="mt-6 flex items-baseline gap-1">
            <span className="text-5xl font-semibold tracking-tight text-gradient-primary">R$ 349</span>
            <span className="text-sm text-muted-foreground">/mês</span>
          </div>
          <Button asChild className="mt-6 h-11 w-full bg-gradient-primary text-primary-foreground hover:opacity-95">
            <Link to="/signup">Testar Elite grátis</Link>
          </Button>
          <div className="my-8 border-t border-primary/15" />
          <ul className="space-y-3 text-[14px]">
            {elite.map((f) => (
              <li key={f} className="flex items-start gap-3">
                <div className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary/20">
                  <Check className="h-2.5 w-2.5 text-primary" strokeWidth={3.5} />
                </div>
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="mx-auto mt-12 max-w-xl text-center text-[12px] text-muted-foreground">
        Pagamentos via Mercado Pago em breve. Trial liberado automaticamente após o cadastro.
      </p>
    </div>
  );
}
