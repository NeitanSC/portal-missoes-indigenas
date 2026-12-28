import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/data";
import { Card } from "@/components/ui/Card";
import { UserInviteForm } from "@/components/dashboard/UserInviteForm";
import { AccessRequestList } from "@/components/dashboard/AccessRequestList";
import type { AccessRequest, Profile } from "@/types/database";

export default async function AdminUsersPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [{ data: users }, { data: requests }] = await Promise.all([
    supabase.from("profiles").select("*").order("email"),
    supabase
      .from("access_requests")
      .select("id, name, email, organization, message, status, created_at, reviewed_at")
      .eq("status", "pendente")
      .order("created_at", { ascending: true }),
  ]);

  const pending = (requests ?? []) as AccessRequest[];

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-stone-900">Usuários e permissões</h1>
      <p className="mt-1 text-stone-600">
        Aprove os pedidos que chegam pelo site ou libere alguém direto pelo e-mail.
      </p>

      <section className="mt-8 max-w-xl">
        <h2 className="mb-3 flex items-center gap-2 font-semibold text-stone-900">
          Pedidos de acesso
          {pending.length > 0 && (
            <span className="rounded-full bg-amber-400 px-2 py-0.5 text-xs font-semibold text-emerald-950">
              {pending.length}
            </span>
          )}
        </h2>
        <AccessRequestList requests={pending} />
      </section>

      <Card className="mt-10 max-w-xl">
        <h2 className="mb-4 font-semibold text-stone-900">Liberar acesso direto</h2>
        <UserInviteForm users={(users ?? []) as Profile[]} />
      </Card>
    </div>
  );
}
