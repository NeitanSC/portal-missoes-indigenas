import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/data";
import { Card } from "@/components/ui/Card";
import { MissionaryForm } from "@/components/dashboard/MissionaryForm";
import { MissionaryList } from "@/components/dashboard/MissionaryList";
import type { MissionaryWithProfile, Profile } from "@/types/database";

export default async function AdminMissionariesPage() {
  // E-mail e telefone de contato só são lidos com a chave de serviço
  // (a página é protegida para administradores pelo proxy).
  await requireAdmin();
  const supabase = createAdminClient();

  const [{ data: missionaries }, { data: profiles }] = await Promise.all([
    supabase
      .from("missionaries")
      .select(
        `
        *,
        profiles ( email )
      `
      )
      .order("name"),
    supabase
      .from("profiles")
      .select("id, email")
      .eq("role", "missionario")
      .order("email"),
  ]);

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-3xl font-semibold text-stone-900">Missionários</h1>
        <p className="mt-1 text-stone-600">
          Cadastre perfis exibidos na página pública e vincule contas de usuários.
        </p>
      </div>

      <Card className="max-w-xl">
        <h2 className="mb-4 font-semibold">Novo missionário</h2>
        <MissionaryForm
          missionarioProfiles={(profiles ?? []) as Pick<Profile, "id" | "email">[]}
        />
      </Card>

      <div>
        <h2 className="mb-4 font-semibold">Cadastrados</h2>
        <MissionaryList
          missionaries={(missionaries ?? []) as MissionaryWithProfile[]}
          missionarioProfiles={(profiles ?? []) as Pick<Profile, "id" | "email">[]}
        />
      </div>
    </div>
  );
}
