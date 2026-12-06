import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PUBLIC_MISSIONARY_COLUMNS, type PublicMissionary } from "@/types/database";

/** Missionários em nome de quem o usuário logado pode publicar. */
export async function getPostableMissionaries(): Promise<PublicMissionary[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  let query = supabase.from("missionaries").select(PUBLIC_MISSIONARY_COLUMNS).order("name");
  if (profile?.role !== "admin") query = query.eq("profile_id", user.id);

  const { data } = await query;
  return (data ?? []) as unknown as PublicMissionary[];
}

/** Garante que quem abre a página é administrador (além da checagem do proxy). */
export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "admin") redirect("/dashboard");
  return profile;
}
