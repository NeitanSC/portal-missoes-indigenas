import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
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
      <h1 className="text-2xl font-bold text-stone-900">Visão geral</h1>
      <p className="mt-1 text-stone-600">Bem-vindo, {profile?.email}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Card>
          <p className="text-sm text-stone-500">Suas postagens</p>
          <p className="text-3xl font-bold text-emerald-800">{postCount ?? 0}</p>
          <Link href="/dashboard/posts/new" className="mt-4 inline-block">
            <Button size="sm">Nova postagem</Button>
          </Link>
        </Card>

        {isAdmin(profile?.role ?? "visitante") && (
          <Card>
            <p className="text-sm text-stone-500">Administração</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/dashboard/admin/missionaries">
                <Button size="sm" variant="secondary">
                  Missionários
                </Button>
              </Link>
              <Link href="/dashboard/admin/users">
                <Button size="sm" variant="secondary">
                  Usuários
                </Button>
              </Link>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
