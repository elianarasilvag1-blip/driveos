-- Enum para tipo de exame
CREATE TYPE public.exam_type AS ENUM ('medico', 'psicotecnico', 'teorica', 'pratica');

-- Enum para resultado do exame
CREATE TYPE public.exam_result AS ENUM ('agendado', 'aprovado', 'reprovado', 'remarcado', 'faltou', 'cancelado');

-- Tabela principal de exames do aluno
CREATE TABLE public.student_exams (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL,
  student_id UUID NOT NULL,
  exam_type public.exam_type NOT NULL,
  scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
  location_id UUID,
  location_name TEXT,
  instructor_id UUID,
  vehicle_id UUID,
  examiner_name TEXT,
  result public.exam_result NOT NULL DEFAULT 'agendado',
  score NUMERIC,
  attempt_number INTEGER NOT NULL DEFAULT 1,
  cost NUMERIC,
  notes TEXT,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.student_exams TO authenticated;
GRANT ALL ON public.student_exams TO service_role;

ALTER TABLE public.student_exams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members read exams" ON public.student_exams FOR SELECT TO authenticated USING (company_id = current_company_id());
CREATE POLICY "Members create exams" ON public.student_exams FOR INSERT TO authenticated WITH CHECK (company_id = current_company_id());
CREATE POLICY "Members update exams" ON public.student_exams FOR UPDATE TO authenticated USING (company_id = current_company_id());
CREATE POLICY "Members delete exams" ON public.student_exams FOR DELETE TO authenticated USING (company_id = current_company_id());

CREATE TRIGGER trg_student_exams_updated_at
BEFORE UPDATE ON public.student_exams
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_student_exams_student ON public.student_exams(student_id);
CREATE INDEX idx_student_exams_company_type ON public.student_exams(company_id, exam_type);
CREATE INDEX idx_student_exams_scheduled ON public.student_exams(scheduled_at);