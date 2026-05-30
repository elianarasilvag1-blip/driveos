import { supabase } from "@/integrations/supabase/client";

const STUDENT_COLUMNS =
  "id,company_id,full_name,cpf,rg,birth_date,phone,email,address,city,state,zip_code,cnh_category,status,enrollment_date,contract_value,notes,avatar_url,created_at";

export type StudentRow = {
  id: string;
  company_id: string;
  full_name: string;
  cpf: string | null;
  rg: string | null;
  birth_date: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zip_code: string | null;
  cnh_category: string;
  status: string;
  enrollment_date: string | null;
  contract_value: number | null;
  notes: string | null;
  avatar_url: string | null;
  created_at: string;
};

export async function fetchStudents() {
  const { data, error } = await supabase
    .from("students")
    .select(STUDENT_COLUMNS)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as StudentRow[];
}
