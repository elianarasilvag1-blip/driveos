# Plano — DriveOS (SaaS Autoescolas)

O escopo que você descreveu é gigantesco (login, planos, sidebar, onboarding tour, usuários, configurações, contratos, ConnectAI, tarefas, veículos, Hoje, financeiro completo, recebimentos, despesas, relatórios, apps aluno/instrutor). Construir tudo de uma vez resulta em código raso e quebrado. Vou entregar em **fases**, começando pela fundação visual + autenticação + shell, que é onde o "uau" do sistema acontece.

## Identidade visual (aplicada em todas as fases)
- **Cores:** fundo `#0B1120` / `#0F172A` (preto fosco azulado), superfícies cinza grafite, accent **verde-lima** `oklch(~0.88 0.20 130)` (não neon)
- **Tipografia:** Inter / Geist, tracking apertado em títulos, muito espaçamento
- **Efeitos:** glassmorphism leve, glow verde sutil em estados ativos, blur, sombras suaves, transições 200–300ms
- **Ícones:** Lucide, finos
- Tokens semânticos no `src/styles.css` em `oklch`. Zero cores hardcoded em componentes.

---

## FASE 1 — Fundação (esta entrega)
1. **Design system completo** em `src/styles.css` (tokens, gradientes, glows, sombras premium)
2. **Lovable Cloud** habilitado (auth + DB para trial, empresas, usuários)
3. **Página de login premium** — split desktop / responsivo mobile
   - Esquerda: mockup dashboard futurista, cards flutuantes (agenda, alunos, financeiro), glow verde, headline "A nova geração das autoescolas"
   - Direita: card glassmorphism, login email/senha, botão "Testar grátis por 7 dias"
4. **Modal/página de signup trial** — 5 campos (nome, autoescola, whatsapp, email, senha) → cria empresa + admin + trial 7 dias automaticamente
5. **Página de planos** — Starter / Elite com badge "MAIS ESCOLHIDO" e glow verde no Elite
6. **Shell autenticado** com **Sidebar premium colapsável** (logo, busca global, grupos PRINCIPAL/ALUNOS/OPERAÇÃO/IA/FINANCEIRO/COMUNICAÇÃO/SISTEMA, footer com usuário)
7. **Dashboard inicial** com contador de trial e cards placeholder
8. **Onboarding tour guiado** (driver.js) no primeiro login com passos pelo sidebar
9. **Schema do banco:** `companies`, `profiles`, `user_roles` (enum app_role com admin/instrutor/secretaria/financeiro/aluno), trigger auto-criação no signup

## FASES SEGUINTES (uma por mensagem sua)
- **FASE 2** — Página Hoje + Tarefas com IA lateral
- **FASE 3** — Alunos + Jornada + Contratos (com IA gerando contrato)
- **FASE 4** — Agenda + Instrutores + Veículos (com agenda própria, manutenção, custo gasolina)
- **FASE 5** — Exames (médico/psicotécnico, teórica, prática)
- **FASE 6** — Financeiro completo (Visão, Fluxo de Caixa, Recebimentos, Despesas com IA OCR, Relatórios)
- **FASE 7** — ConnectAI chat completo + automações + Importação IA
- **FASE 8** — Configurações (hub com abas) + Usuários (CRUD + permissões)
- **FASE 9** — Bloqueio pós-trial + integração Mercado Pago
- **FASE 10** — Apps aluno e instrutor

## Detalhes técnicos
- TanStack Start + rotas separadas por seção (SEO)
- Auth via Supabase com `onAuthStateChange`, sem armazenar roles em profiles
- RLS em todas as tabelas, `has_role()` security definer
- Trigger `handle_new_user` cria company + profile + role admin + trial 7d
- `react-joyride` ou `driver.js` para o tour

Posso começar a Fase 1 agora?
