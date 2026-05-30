import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { DEFAULT_CONTRACT_TEMPLATE } from "./default-template";

export async function ensureDefaultContractTemplate(
  supabase: SupabaseClient<Database>,
  companyId: string,
  userId: string,
) {
  const { data: existing } = await supabase
    .from("contract_templates")
    .select("id")
    .eq("company_id", companyId)
    .limit(1);

  if (existing && existing.length > 0) return;

  await supabase.from("contract_templates").insert({
    company_id: companyId,
    created_by: userId,
    name: DEFAULT_CONTRACT_TEMPLATE.name,
    fixed_rules_md: DEFAULT_CONTRACT_TEMPLATE.fixed_rules_md,
    base_body_md: DEFAULT_CONTRACT_TEMPLATE.base_body_md,
    footer_md: DEFAULT_CONTRACT_TEMPLATE.footer_md,
    active: true,
  });
}
