import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import { isAdmin } from "@/lib/auth/rbac";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, email")
    .eq("id", user!.id)
    .single();

  const { count: postCount } = await supabase
    .from("posts")
    .select("*", { count: "exact", head: true })
    .eq("author_id", user!.id);

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-stone-900">Visão geral</h1>
      <p className="mt-1 text-stone-600">Bem-vindo, {profile?.email}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Card>
          <p className="text-sm text-stone-500">Suas postagens</p>
          <p className="font-display text-4xl font-semibold text-emerald-800">{postCount ?? 0}</p>
          <ButtonLink href="/dashboard/posts/new" size="sm" className="mt-4">
            Nova postagem
          </ButtonLink>
        </Card>

        {isAdmin(profile?.role ?? "visitante") && (
          <Card>
            <p className="text-sm text-stone-500">Administração</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <ButtonLink href="/dashboard/admin/missionaries" size="sm" variant="secondary">
                Missionários
              </ButtonLink>
              <ButtonLink href="/dashboard/admin/users" size="sm" variant="secondary">
                Usuários
              </ButtonLink>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
