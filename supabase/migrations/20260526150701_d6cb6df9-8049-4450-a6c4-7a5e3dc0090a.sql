CREATE TYPE public.exam_location_type AS ENUM ('medico', 'psicotecnico', 'teorica', 'pratica');

CREATE TABLE public.exam_locations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL,
  name TEXT NOT NULL,
  type public.exam_location_type NOT NULL,
  address TEXT,
  phone TEXT,
  notes TEXT,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.exam_locations TO authenticated;
GRANT ALL ON public.exam_locations TO service_role;

ALTER TABLE public.exam_locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members read locations" ON public.exam_locations FOR SELECT TO authenticated USING (company_id = public.current_company_id());
CREATE POLICY "Members create locations" ON public.exam_locations FOR INSERT TO authenticated WITH CHECK (company_id = public.current_company_id());
CREATE POLICY "Members update locations" ON public.exam_locations FOR UPDATE TO authenticated USING (company_id = public.current_company_id());
CREATE POLICY "Members delete locations" ON public.exam_locations FOR DELETE TO authenticated USING (company_id = public.current_company_id());

CREATE TRIGGER trg_exam_locations_updated_at
BEFORE UPDATE ON public.exam_locations
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();