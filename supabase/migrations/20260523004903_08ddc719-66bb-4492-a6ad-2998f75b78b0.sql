
CREATE TYPE public.vehicle_status AS ENUM ('disponivel', 'manutencao', 'indisponivel');
CREATE TYPE public.lesson_type AS ENUM ('teorica', 'pratica');
CREATE TYPE public.lesson_status AS ENUM ('agendada', 'realizada', 'cancelada', 'falta');

-- INSTRUCTORS
CREATE TABLE public.instructors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  cnh_categories public.cnh_category[] NOT NULL DEFAULT ARRAY['B']::public.cnh_category[],
  color TEXT NOT NULL DEFAULT '#a3e635',
  active BOOLEAN NOT NULL DEFAULT true,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_instructors_company ON public.instructors(company_id);
ALTER TABLE public.instructors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read instructors" ON public.instructors FOR SELECT TO authenticated USING (company_id = public.current_company_id());
CREATE POLICY "Members create instructors" ON public.instructors FOR INSERT TO authenticated WITH CHECK (company_id = public.current_company_id());
CREATE POLICY "Members update instructors" ON public.instructors FOR UPDATE TO authenticated USING (company_id = public.current_company_id());
CREATE POLICY "Members delete instructors" ON public.instructors FOR DELETE TO authenticated USING (company_id = public.current_company_id());
CREATE TRIGGER trg_instructors_updated_at BEFORE UPDATE ON public.instructors FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- VEHICLES
CREATE TABLE public.vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  plate TEXT NOT NULL,
  brand TEXT,
  model TEXT NOT NULL,
  year INTEGER,
  cnh_category public.cnh_category NOT NULL DEFAULT 'B',
  current_km INTEGER NOT NULL DEFAULT 0,
  fuel_type TEXT,
  status public.vehicle_status NOT NULL DEFAULT 'disponivel',
  color TEXT NOT NULL DEFAULT '#84cc16',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_vehicles_company ON public.vehicles(company_id);
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read vehicles" ON public.vehicles FOR SELECT TO authenticated USING (company_id = public.current_company_id());
CREATE POLICY "Members create vehicles" ON public.vehicles FOR INSERT TO authenticated WITH CHECK (company_id = public.current_company_id());
CREATE POLICY "Members update vehicles" ON public.vehicles FOR UPDATE TO authenticated USING (company_id = public.current_company_id());
CREATE POLICY "Members delete vehicles" ON public.vehicles FOR DELETE TO authenticated USING (company_id = public.current_company_id());
CREATE TRIGGER trg_vehicles_updated_at BEFORE UPDATE ON public.vehicles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- LESSONS
CREATE TABLE public.lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  instructor_id UUID REFERENCES public.instructors(id) ON DELETE SET NULL,
  vehicle_id UUID REFERENCES public.vehicles(id) ON DELETE SET NULL,
  lesson_type public.lesson_type NOT NULL DEFAULT 'pratica',
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  status public.lesson_status NOT NULL DEFAULT 'agendada',
  km_start INTEGER,
  km_end INTEGER,
  notes TEXT,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_lessons_company_starts ON public.lessons(company_id, starts_at);
CREATE INDEX idx_lessons_instructor ON public.lessons(instructor_id, starts_at);
CREATE INDEX idx_lessons_vehicle ON public.lessons(vehicle_id, starts_at);
CREATE INDEX idx_lessons_student ON public.lessons(student_id, starts_at);
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read lessons" ON public.lessons FOR SELECT TO authenticated USING (company_id = public.current_company_id());
CREATE POLICY "Members create lessons" ON public.lessons FOR INSERT TO authenticated WITH CHECK (company_id = public.current_company_id());
CREATE POLICY "Members update lessons" ON public.lessons FOR UPDATE TO authenticated USING (company_id = public.current_company_id());
CREATE POLICY "Members delete lessons" ON public.lessons FOR DELETE TO authenticated USING (company_id = public.current_company_id());
CREATE TRIGGER trg_lessons_updated_at BEFORE UPDATE ON public.lessons FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
