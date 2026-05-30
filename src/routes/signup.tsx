import { createFileRoute, Link, redirect, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Zap, ArrowLeft, Sparkles, Check } from "lucide-react";

export const Route = createFileRoute("/signup")({
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session) throw redirect({ to: "/dashboard" });
  },
  component: SignupPage,
  head: () => ({
    meta: [
      { title: "Teste grátis 7 dias — DriveOS" },
      { name: "description", content: "Crie sua conta DriveOS em menos de 1 minuto. 7 dias grátis, sem cartão." },
    ],
  }),
});

function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ fullName: "", companyName: "", whatsapp: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          full_name: form.fullName,
          company_name: form.companyName,
          whatsapp: form.whatsapp,
        },
      },
    });
    if (error) { setLoading(false); toast.error("Erro ao criar conta", { description: error.message }); return; }
    // Auto sign-in (auto-confirm está ativo)
    await supabase.auth.signInWithPassword({ email: form.email, password: form.password });
    setLoading(false);
    toast.success("Sua autoescola está pronta", { description: "7 dias grátis liberados." });
    router.navigate({ to: "/dashboard" });
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="dark min-h-screen bg-background px-6 py-10 text-foreground sm:px-10">
      <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Voltar
      </Link>

      <div className="mx-auto mt-12 grid w-full max-w-5xl gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div className="space-y-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-primary glow-primary">
              <Zap className="h-5 w-5 text-primary-foreground" strokeWidth={2.5} />
            </div>
            <span className="text-lg font-semibold">DriveOS</span>
          </div>

          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-medium text-primary">
              <Sparkles className="h-3 w-3" /> 7 dias grátis · sem cartão
            </div>
            <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
              Sua autoescola pronta em <span className="text-gradient-primary">menos de 1 minuto.</span>
            </h1>
            <p className="mt-4 max-w-md text-[15px] text-muted-foreground">
              Sem CNPJ, sem cartão, sem burocracia. Você completa os detalhes depois, dentro do sistema.
            </p>
          </div>

          <ul className="space-y-3 text-[14px]">
            {[
              "Agenda, alunos, financeiro e tarefas",
              "Onboarding inteligente passo a passo",
              "ConnectAI para automatizar sua operação",
              "Cancele quando quiser",
            ].map((f) => (
              <li key={f} className="flex items-center gap-3">
                <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/15">
                  <Check className="h-3 w-3 text-primary" strokeWidth={3} />
                </div>
                <span className="text-muted-foreground">{f}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass rounded-2xl p-8 shadow-lg">
          <h2 className="text-xl font-semibold tracking-tight">Criar conta</h2>
          <p className="mt-1 text-sm text-muted-foreground">Comece agora seu teste grátis</p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <Field label="Seu nome" id="fullName">
              <Input id="fullName" required value={form.fullName} onChange={set("fullName")} placeholder="João Silva" className="h-11 bg-surface/60" />
            </Field>
            <Field label="Nome da autoescola" id="companyName">
              <Input id="companyName" required value={form.companyName} onChange={set("companyName")} placeholder="Autoescola Alfa" className="h-11 bg-surface/60" />
            </Field>
            <Field label="WhatsApp" id="whatsapp">
              <Input id="whatsapp" required value={form.whatsapp} onChange={set("whatsapp")} placeholder="(11) 99999-9999" className="h-11 bg-surface/60" />
            </Field>
            <Field label="Email" id="email">
              <Input id="email" type="email" required value={form.email} onChange={set("email")} placeholder="voce@autoescola.com" className="h-11 bg-surface/60" />
            </Field>
            <Field label="Senha" id="password">
              <Input id="password" type="password" required minLength={6} value={form.password} onChange={set("password")} className="h-11 bg-surface/60" />
            </Field>

            <Button type="submit" disabled={loading} className="mt-2 h-11 w-full bg-gradient-primary text-primary-foreground glow-primary hover:opacity-95">
              {loading ? "Criando sua autoescola…" : "Começar teste grátis"}
            </Button>

            <p className="text-center text-[11px] text-muted-foreground">
              Ao continuar você concorda com os Termos e a Política de Privacidade.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-[13px]">{label}</Label>
      {children}
    </div>
  );
}
