import "server-only";

import { createClient } from "@supabase/supabase-js";

/**
 * Cliente com service role: ignora RLS. Use SOMENTE em server actions,
 * depois de verificar que quem chama é admin.
 */
export function createAdminClient() {
  if (typeof window !== "undefined") {
    throw new Error("createAdminClient só pode ser usado no servidor");
  }
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY não configurada");

  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
