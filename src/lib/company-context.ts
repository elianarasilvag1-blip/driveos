import { supabase } from "@/integrations/supabase/client";

export type CompanyContext = {
  companyId: string;
  companyName: string;
  plan: string;
  trialEndsAt: string;
  userName: string;
  role: string;
};

export async function loadCompanyContext(): Promise<CompanyContext> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Não autenticado");
  }

  const [{ data: profile, error: profileError }, { data: role }] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, company_id, companies(name, plan, trial_ends_at)")
      .eq("id", user.id)
      .single(),
    supabase.from("user_roles").select("role").eq("user_id", user.id).limit(1).single(),
  ]);

  if (profileError || !profile) {
    throw new Error("Perfil não encontrado");
  }

  const company = (profile as { companies: { name: string; plan: string; trial_ends_at: string } })
    .companies;

  return {
    companyId: profile.company_id,
    companyName: company.name,
    plan: company.plan,
    trialEndsAt: company.trial_ends_at,
    userName: profile.full_name,
    role: role?.role ?? "admin",
  };
}
