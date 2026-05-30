import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export function getServerSupabaseEnv() {
  const url = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
  const key =
    process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Variáveis Supabase ausentes no servidor (SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY).",
    );
  }

  return { url, key };
}

export function getBearerAccessToken(request: Request): string | null {
  const auth =
    request.headers.get("authorization") ?? request.headers.get("Authorization");

  if (!auth?.startsWith("Bearer ")) {
    return null;
  }

  const token = auth.slice("Bearer ".length).trim();
  return token.length > 0 ? token : null;
}

export async function getAuthenticatedSupabaseUser(request: Request) {
  const accessToken = getBearerAccessToken(request);

  if (!accessToken) {
    return { error: "missing_token" as const };
  }

  const { url, key } = getServerSupabaseEnv();
  const supabase = createClient<Database>(url, key, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });

  const { data, error } = await supabase.auth.getUser(accessToken);

  if (error || !data.user) {
    return { error: "invalid_token" as const, details: error?.message };
  }

  return { supabase, user: data.user, accessToken };
}
