-- Contracts module: templates, contracts, numbering

CREATE TYPE public.contract_status AS ENUM ('draft', 'final', 'void');

CREATE TABLE public.contract_counters (
  company_id UUID PRIMARY KEY REFERENCES public.companies(id) ON DELETE CASCADE,
  next_number INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE public.contract_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  header_logo_url TEXT,
  fixed_rules_md TEXT NOT NULL DEFAULT '',
  base_body_md TEXT NOT NULL DEFAULT '',
  footer_md TEXT NOT NULL DEFAULT '',
  active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.contracts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  template_id UUID REFERENCES public.contract_templates(id) ON DELETE SET NULL,
  contract_number INTEGER NOT NULL,
  input_free_text TEXT NOT NULL DEFAULT '',
  generated_md TEXT NOT NULL DEFAULT '',
  status public.contract_status NOT NULL DEFAULT 'draft',
  pdf_path TEXT,
  pdf_url TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  finalized_at TIMESTAMPTZ,
  UNIQUE (company_id, contract_number)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.contract_counters TO authenticated;
GRANT ALL ON public.contract_counters TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contract_templates TO authenticated;
GRANT ALL ON public.contract_templates TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contracts TO authenticated;
GRANT ALL ON public.contracts TO service_role;

ALTER TABLE public.contract_counters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contract_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contracts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members read counters" ON public.contract_counters FOR SELECT TO authenticated
  USING (company_id = public.current_company_id());
CREATE POLICY "Members manage counters" ON public.contract_counters FOR ALL TO authenticated
  USING (company_id = public.current_company_id())
  WITH CHECK (company_id = public.current_company_id());

CREATE POLICY "Members read templates" ON public.contract_templates FOR SELECT TO authenticated
  USING (company_id = public.current_company_id());
CREATE POLICY "Members create templates" ON public.contract_templates FOR INSERT TO authenticated
  WITH CHECK (company_id = public.current_company_id());
CREATE POLICY "Members update templates" ON public.contract_templates FOR UPDATE TO authenticated
  USING (company_id = public.current_company_id());
CREATE POLICY "Members delete templates" ON public.contract_templates FOR DELETE TO authenticated
  USING (company_id = public.current_company_id());

CREATE POLICY "Members read contracts" ON public.contracts FOR SELECT TO authenticated
  USING (company_id = public.current_company_id());
CREATE POLICY "Members create contracts" ON public.contracts FOR INSERT TO authenticated
  WITH CHECK (company_id = public.current_company_id());
CREATE POLICY "Members update contracts" ON public.contracts FOR UPDATE TO authenticated
  USING (company_id = public.current_company_id());
CREATE POLICY "Members delete contracts" ON public.contracts FOR DELETE TO authenticated
  USING (company_id = public.current_company_id());

CREATE TRIGGER trg_contract_templates_updated_at
  BEFORE UPDATE ON public.contract_templates
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_contracts_updated_at
  BEFORE UPDATE ON public.contracts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_contract_templates_company ON public.contract_templates(company_id);
CREATE INDEX idx_contracts_company ON public.contracts(company_id);
CREATE INDEX idx_contracts_student ON public.contracts(student_id);
CREATE INDEX idx_contracts_created ON public.contracts(created_at DESC);

-- Allocate next contract number atomically per company
CREATE OR REPLACE FUNCTION public.allocate_contract_number(p_company_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  num INTEGER;
BEGIN
  IF p_company_id IS DISTINCT FROM public.current_company_id() THEN
    RAISE EXCEPTION 'Unauthorized company';
  END IF;

  INSERT INTO public.contract_counters (company_id, next_number)
  VALUES (p_company_id, 2)
  ON CONFLICT (company_id) DO UPDATE
  SET next_number = contract_counters.next_number + 1
  RETURNING contract_counters.next_number - 1 INTO num;

  RETURN num;
END;
$$;

GRANT EXECUTE ON FUNCTION public.allocate_contract_number(UUID) TO authenticated;

-- Storage bucket for contract PDFs
INSERT INTO storage.buckets (id, name, public)
VALUES ('contracts', 'contracts', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Members read contract files"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'contracts'
    AND (storage.foldername(name))[1] = public.current_company_id()::text
  );

CREATE POLICY "Members upload contract files"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'contracts'
    AND (storage.foldername(name))[1] = public.current_company_id()::text
  );

CREATE POLICY "Members update contract files"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'contracts'
    AND (storage.foldername(name))[1] = public.current_company_id()::text
  );

CREATE POLICY "Members delete contract files"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'contracts'
    AND (storage.foldername(name))[1] = public.current_company_id()::text
  );
