import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";
import { UserInviteForm } from "@/components/dashboard/UserInviteForm";
import type { Profile } from "@/types/database";

export default async function AdminUsersPage() {
  const supabase = await createClient();

  const { data: users } = await supabase
    .from("profiles")
    .select("*")
    .order("email");

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-stone-900">Usuários e permissões</h1>
      <p className="mt-1 text-stone-600">
        Libere o acesso dos missionários pelo e-mail. Eles entram sem senha.
      </p>

      <Card className="mt-8 max-w-xl">
        <UserInviteForm users={(users ?? []) as Profile[]} />
      </Card>
    </div>
  );
}
