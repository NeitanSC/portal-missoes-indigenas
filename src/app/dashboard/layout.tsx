import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { canAccessDashboard } from "@/lib/auth/rbac";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import type { Profile } from "@/types/database";

async function getSessionProfile(): Promise<Profile> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile || !canAccessDashboard(profile.role)) {
    redirect("/login?error=forbidden");
  }

  return profile as Profile;
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getSessionProfile();

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <DashboardNav role={profile.role} email={profile.email} />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</main>
    </div>
  );
}
