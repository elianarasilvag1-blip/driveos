import { createFileRoute, Link, redirect, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";

import {
  ArrowRight,
  ShieldCheck,
  Search,
  Bot,
  Activity,
} from "lucide-react";

export const Route = createFileRoute("/")({
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();

    if (data.session) {
      throw redirect({ to: "/dashboard" });
    }
  },

  component: LoginPage,

  head: () => ({
    meta: [
      {
        title: "DriveOS — Sistema Operacional para Autoescolas",
      },
    ],
  }),
});

function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  const [iaText, setIaText] = useState("");

  const phrases = [
    "Verificando alunos aptos para exame...",
    "Analisando veículos em aula...",
    "Detectando alunos em débito...",
    "Organizando provas práticas...",
    "Analisando faturamento do dia...",
    "Ana possui exame médico às 18h...",
    "HB20 finaliza aula às 19:40...",
    "3 alunos prontos para prova prática...",
  ];

  useEffect(() => {
    let phraseIndex = 0;
    let charIndex = 0;
    let deleting = false;

    const interval = setInterval(() => {
      const current = phrases[phraseIndex];

      if (!deleting) {
        setIaText(current.slice(0, charIndex));
        charIndex++;

        if (charIndex > current.length) {
          deleting = true;

          setTimeout(() => {}, 2200);
        }
      } else {
        setIaText(current.slice(0, charIndex));
        charIndex--;

        if (charIndex === 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
        }
      }
    }, deleting ? 20 : 55);

    return () => clearInterval(interval);
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      toast.error("Erro ao entrar", {
        description: error.message,
      });

      return;
    }

    if (rememberMe) {
      localStorage.setItem("driveos_keep_logged", "true");
    } else {
      localStorage.removeItem("driveos_keep_logged");
    }

    toast.success("Bem-vinda ao DriveOS");

    router.navigate({
      to: "/dashboard",
    });
  };

  return (
    <div className="dark relative min-h-screen overflow-hidden bg-background text-foreground">
      {/* BG — login sempre escuro */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(183,255,0,0.08),transparent_30%)]" />

      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent,rgba(255,255,255,0.02))]" />

      {/* GRID */}
      <div className="absolute inset-0 opacity-[0.03]">
        <div
          className="h-full w-full"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <div className="relative z-10 grid min-h-screen lg:grid-cols-[1.2fr_0.9fr]">
        {/* LEFT */}
        <div className="relative hidden overflow-hidden border-r border-border lg:flex">
          <div className="absolute left-[-120px] top-[-120px] h-[320px] w-[320px] rounded-full bg-primary/10 blur-[120px]" />

          <div className="absolute bottom-[-200px] right-[-100px] h-[400px] w-[400px] rounded-full bg-muted/40 blur-[120px]" />

          <div className="relative flex w-full flex-col justify-between p-10">
            {/* LOGO */}
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-border bg-card">
                <img
                  src="/logo.png"
                  alt="DriveOS"
                  className="h-full w-full object-cover"
                />
              </div>

              <div>
                <h1 className="text-xl font-semibold tracking-tight">
                  DriveOS
                </h1>

                <p className="text-sm text-muted-foreground">
                  Sistema operacional para autoescolas
                </p>
              </div>
            </div>

            {/* MAIN CARD */}
            <div className="relative mx-auto flex w-full max-w-[760px] items-center justify-center">
              <div className="relative w-full overflow-hidden rounded-[34px] border border-border bg-card/90 p-7 shadow-[0_0_80px_rgba(0,0,0,0.8)] backdrop-blur-2xl">
                {/* TOP */}
                <div className="mb-8 flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                      Controle operacional
                    </p>

                    <h2 className="mt-2 text-3xl font-semibold tracking-tight">
                      Sua autoescola em tempo real
                    </h2>
                  </div>

                  <div className="rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-xs font-medium text-primary">
                    IA Ativa
                  </div>
                </div>

                {/* GRAPH */}
                <div className="relative mb-8 h-[240px] overflow-hidden rounded-3xl border border-border bg-muted/50 p-6">
                  <svg
                    viewBox="0 0 600 220"
                    className="absolute inset-0 h-full w-full"
                  >
                    <defs>
                      <linearGradient id="lineFill" x1="0" x2="0" y1="0" y2="1">
                        <stop
                          offset="0%"
                          stopColor="#b7ff00"
                          stopOpacity="0.16"
                        />

                        <stop
                          offset="100%"
                          stopColor="#b7ff00"
                          stopOpacity="0"
                        />
                      </linearGradient>
                    </defs>

                    <path
                      d="M0 200 C100 170 140 100 210 120 C280 140 320 50 400 70 C480 90 520 10 600 20 L600 220 L0 220 Z"
                      fill="url(#lineFill)"
                    />

                    <path
                      d="M0 200 C100 170 140 100 210 120 C280 140 320 50 400 70 C480 90 520 10 600 20"
                      stroke="#b7ff00"
                      strokeWidth="4"
                      fill="none"
                      strokeLinecap="round"
                      className="animate-[drawLine_2s_ease]"
                      style={{
                        strokeDasharray: 2000,
                        strokeDashoffset: 0,
                      }}
                    />
                  </svg>

                  <div className="relative z-10 flex h-full flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Receita operacional
                        </p>

                        <h3 className="mt-1 text-4xl font-bold tracking-tight">
                          R$ 48.920
                        </h3>
                      </div>

                      <div className="rounded-2xl border border-border bg-muted/40 px-4 py-3 backdrop-blur-xl">
                        <p className="text-xs text-muted-foreground">
                          Crescimento
                        </p>

                        <h4 className="mt-1 text-lg font-semibold text-primary">
                          +18.4%
                        </h4>
                      </div>
                    </div>

                    {/* cards */}
                    <div className="relative z-20 grid grid-cols-3 gap-4">
                      <div className="rounded-2xl border border-border bg-card/95 p-4 backdrop-blur-xl">
                        <p className="text-xs text-muted-foreground">
                          Aulas hoje
                        </p>

                        <h4 className="mt-2 text-xl font-semibold">
                          42
                        </h4>
                      </div>

                      <div className="rounded-2xl border border-border bg-card/95 p-4 backdrop-blur-xl">
                        <p className="text-xs text-muted-foreground">
                          Novos alunos
                        </p>

                        <h4 className="mt-2 text-xl font-semibold">
                          +12
                        </h4>
                      </div>

                      <div className="rounded-2xl border border-border bg-card/95 p-4 backdrop-blur-xl">
                        <p className="text-xs text-muted-foreground">
                          Aprovações
                        </p>

                        <h4 className="mt-2 text-xl font-semibold text-primary">
                          91%
                        </h4>
                      </div>
                    </div>
                  </div>
                </div>

                {/* IA */}
                <div className="rounded-3xl border border-border bg-gradient-to-b from-card to-muted/30 p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10">
                      <Bot className="h-5 w-5 text-primary" />
                    </div>

                    <div>
                      <p className="text-sm font-medium">
                        Inteligência Artificial
                      </p>

                      <p className="text-xs text-muted-foreground">
                        Monitorando operação em tempo real
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 rounded-2xl border border-border bg-muted/50 p-4 font-mono text-sm text-primary">
                    {iaText}
                    <span className="animate-pulse">|</span>
                  </div>
                </div>
              </div>
            </div>

            {/* TITLE */}
            <div className="max-w-xl">
              <h2 className="text-5xl font-black leading-[1.05] tracking-tight">
                Controle total da sua autoescola.
              </h2>

              <div className="mt-3 h-[2px] w-40 rounded-full bg-gradient-to-r from-primary via-muted-foreground to-transparent" />

              <p className="mt-5 text-base leading-relaxed text-muted-foreground">
                Gerencie alunos, exames, veículos, instrutores e financeiro em
                um sistema operacional inteligente criado para autoescolas
                modernas.
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="relative flex items-center justify-center px-8 py-12">
          <div className="w-full max-w-md">
            {/* MOBILE */}
            <div className="mb-10 flex items-center gap-4 lg:hidden">
              <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-border bg-card">
                <img
                  src="/logo.png"
                  alt="DriveOS"
                  className="h-full w-full object-cover"
                />
              </div>

              <div>
                <h1 className="text-xl font-semibold">
                  DriveOS
                </h1>

                <p className="text-sm text-muted-foreground">
                  Sistema para autoescolas
                </p>
              </div>
            </div>

            {/* LOGIN */}
            <div className="rounded-[32px] border border-border bg-muted/40 p-8 shadow-[0_0_80px_rgba(0,0,0,0.5)] backdrop-blur-2xl">
              <div className="mb-8">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs text-primary">
                  <Activity className="h-3.5 w-3.5" />
                  Plataforma online
                </div>

                <h2 className="text-4xl font-bold tracking-tight">
                  Entrar no sistema
                </h2>

                <p className="mt-3 text-muted-foreground">
                  Acesse sua operação em segundos.
                </p>
              </div>

              <form onSubmit={onSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label className="text-foreground/80">
                    Email ou usuário
                  </Label>

                  <div className="relative">
                    <Input
                      type="text"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="voce@autoescola.com"
                      className="h-14 rounded-2xl border-border bg-card pl-12 text-foreground placeholder:text-muted-foreground focus:border-primary/40"
                    />

                    <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-foreground/80">
                      Senha
                    </Label>

                    <button
                      type="button"
                      className="text-xs text-muted-foreground hover:text-primary"
                    >
                      Recuperar acesso
                    </button>
                  </div>

                  <Input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-14 rounded-2xl border-border bg-card text-foreground placeholder:text-muted-foreground focus:border-primary/40"
                  />
                </div>

                <div className="flex items-start gap-3 pt-1">
                  <Checkbox
                    id="remember"
                    checked={rememberMe}
                    onCheckedChange={(checked) =>
                      setRememberMe(checked === true)
                    }
                    className="mt-0.5 border-border"
                  />

                  <div>
                    <label
                      htmlFor="remember"
                      className="cursor-pointer text-sm font-medium text-foreground/80"
                    >
                      Manter conexão
                    </label>

                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      Seu acesso continuará ativo neste dispositivo.
                    </p>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="group h-14 w-full rounded-2xl border-0 bg-gradient-to-r from-[#d9ff57] via-[#b7ff00] to-[#84ff00] text-black shadow-[0_0_40px_rgba(183,255,0,0.35)] transition-all hover:scale-[1.01] hover:shadow-[0_0_60px_rgba(183,255,0,0.55)]"
                >
                  {loading ? (
                    "Entrando..."
                  ) : (
                    <>
                      Entrar no DriveOS

                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </Button>
              </form>

              <div className="relative my-8">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border" />
                </div>

                <div className="relative flex justify-center">
                  <span className="bg-card px-3 text-xs uppercase tracking-[0.25em] text-muted-foreground">
                    ou
                  </span>
                </div>
              </div>

              <Button
                asChild
                variant="outline"
                className="h-14 w-full rounded-2xl border-border bg-muted/40 text-foreground hover:bg-accent"
              >
                <Link to="/signup">
                  Testar grátis por 7 dias
                </Link>
              </Button>

              <div className="mt-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="h-4 w-4 text-primary" />
                Sem cartão • Sem fidelidade • Cancele quando quiser
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes drawLine {
          from {
            stroke-dashoffset: 2000;
          }
          to {
            stroke-dashoffset: 0;
          }
        }
      `}</style>
    </div>
  );
}