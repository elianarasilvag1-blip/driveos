
-- Enum de status do aluno
CREATE TYPE public.student_status AS ENUM (
  'lead',
  'matriculado',
  'aulas_teoricas',
  'aulas_praticas',
  'exame',
  'aprovado',
  'reprovado',
  'cancelado'
);

-- Enum de categoria CNH
CREATE TYPE public.cnh_category AS ENUM ('A', 'B', 'AB', 'C', 'D', 'E', 'ACC');

CREATE TABLE public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  cpf TEXT,
  rg TEXT,
  birth_date DATE,
  phone TEXT,
  email TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  cnh_category public.cnh_category NOT NULL DEFAULT 'B',
  status public.student_status NOT NULL DEFAULT 'lead',
  enrollment_date DATE,
  contract_value NUMERIC(10,2),
  notes TEXT,
  avatar_url TEXT,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_students_company ON public.students(company_id);
CREATE INDEX idx_students_status ON public.students(company_id, status);
CREATE INDEX idx_students_name ON public.students(company_id, full_name);

ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members read company students"
  ON public.students FOR SELECT TO authenticated
  USING (company_id = public.current_company_id());

CREATE POLICY "Members create company students"
  ON public.students FOR INSERT TO authenticated
  WITH CHECK (company_id = public.current_company_id());

CREATE POLICY "Members update company students"
  ON public.students FOR UPDATE TO authenticated
  USING (company_id = public.current_company_id());

CREATE POLICY "Members delete company students"
  ON public.students FOR DELETE TO authenticated
  USING (company_id = public.current_company_id());

CREATE TRIGGER trg_students_updated_at
  BEFORE UPDATE ON public.students
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
