import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { Card } from "@/components/ui/Card";
import { MissionaryForm } from "@/components/dashboard/MissionaryForm";
import type { Missionary } from "@/types/database";

export const metadata: Metadata = { title: "Meu perfil" };

export default async function MyProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // O próprio missionário lê também o e-mail e telefone dele, pelo servidor.
  const { data: missionary } = await createAdminClient()
    .from("missionaries")
    .select("*")
    .eq("profile_id", user.id)
    .maybeSingle();

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-stone-900">Meu perfil</h1>
      <p className="mt-1 text-stone-600">
        Estas informações aparecem na sua página pública no portal.
      </p>

      {missionary ? (
        <Card className="mt-8 max-w-2xl">
          <MissionaryForm mode="self" missionary={missionary as Missionary} />
        </Card>
      ) : (
        <Card className="mt-8 max-w-xl">
          <p className="text-stone-600">
            Sua conta ainda não está ligada a um perfil de missionário. Peça à
            administração do portal para fazer o vínculo.
          </p>
        </Card>
      )}
    </div>
  );
}
