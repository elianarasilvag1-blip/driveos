-- Enums
CREATE TYPE public.transaction_type AS ENUM ('receita', 'despesa');
CREATE TYPE public.transaction_status AS ENUM ('pendente', 'pago', 'atrasado', 'cancelado');
CREATE TYPE public.payment_method AS ENUM ('dinheiro', 'pix', 'cartao_credito', 'cartao_debito', 'boleto', 'transferencia', 'outro');

-- Categorias
CREATE TABLE public.payment_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL,
  name text NOT NULL,
  type transaction_type NOT NULL,
  color text NOT NULL DEFAULT '#a3e635',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_payment_categories_company ON public.payment_categories(company_id);
ALTER TABLE public.payment_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members read categories" ON public.payment_categories FOR SELECT TO authenticated USING (company_id = current_company_id());
CREATE POLICY "Members create categories" ON public.payment_categories FOR INSERT TO authenticated WITH CHECK (company_id = current_company_id());
CREATE POLICY "Members update categories" ON public.payment_categories FOR UPDATE TO authenticated USING (company_id = current_company_id());
CREATE POLICY "Members delete categories" ON public.payment_categories FOR DELETE TO authenticated USING (company_id = current_company_id());

-- Transações
CREATE TABLE public.transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL,
  type transaction_type NOT NULL,
  status transaction_status NOT NULL DEFAULT 'pendente',
  description text NOT NULL,
  amount numeric(12,2) NOT NULL CHECK (amount >= 0),
  category_id uuid REFERENCES public.payment_categories(id) ON DELETE SET NULL,
  student_id uuid REFERENCES public.students(id) ON DELETE SET NULL,
  due_date date NOT NULL,
  paid_at date,
  payment_method payment_method,
  attachment_url text,
  notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_transactions_company ON public.transactions(company_id);
CREATE INDEX idx_transactions_status ON public.transactions(status);
CREATE INDEX idx_transactions_due ON public.transactions(due_date);
CREATE INDEX idx_transactions_type ON public.transactions(type);
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members read transactions" ON public.transactions FOR SELECT TO authenticated USING (company_id = current_company_id());
CREATE POLICY "Members create transactions" ON public.transactions FOR INSERT TO authenticated WITH CHECK (company_id = current_company_id());
CREATE POLICY "Members update transactions" ON public.transactions FOR UPDATE TO authenticated USING (company_id = current_company_id());
CREATE POLICY "Members delete transactions" ON public.transactions FOR DELETE TO authenticated USING (company_id = current_company_id());

CREATE TRIGGER trg_transactions_updated_at BEFORE UPDATE ON public.transactions FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();