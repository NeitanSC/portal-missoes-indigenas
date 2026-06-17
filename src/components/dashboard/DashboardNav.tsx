"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { isAdmin } from "@/lib/auth/rbac";
import type { UserRole } from "@/types/database";
import { signOut } from "@/lib/actions";
import { Button } from "@/components/ui/Button";

interface DashboardNavProps {
  role: UserRole;
  email: string;
}

const links = [
  { href: "/dashboard", label: "Visão geral" },
  { href: "/dashboard/posts", label: "Minhas postagens" },
  { href: "/dashboard/posts/new", label: "Nova postagem" },
];

const adminLinks = [
  { href: "/dashboard/admin/missionaries", label: "Missionários" },
  { href: "/dashboard/admin/users", label: "Usuários" },
];

export function DashboardNav({ role, email }: DashboardNavProps) {
  const pathname = usePathname();

  return (
    <aside className="w-full shrink-0 border-b border-stone-200 bg-white lg:w-64 lg:border-b-0 lg:border-r">
      <div className="p-6">
        <Link href="/" className="text-lg font-semibold text-emerald-900">
          Dashboard
        </Link>
        <p className="mt-1 truncate text-xs text-stone-500">{email}</p>
        <p className="text-xs font-medium capitalize text-emerald-700">{role}</p>
      </div>
      <nav className="flex flex-wrap gap-1 px-4 pb-4 lg:flex-col">
        {[...links, ...(isAdmin(role) ? adminLinks : [])].map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "rounded-lg px-3 py-2 text-sm transition-colors",
              pathname === link.href
                ? "bg-emerald-50 font-medium text-emerald-900"
                : "text-stone-600 hover:bg-stone-50"
            )}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <div className="border-t border-stone-200 p-4">
        <form action={signOut}>
          <Button type="submit" variant="ghost" size="sm" className="w-full">
            Sair
          </Button>
        </form>
      </div>
    </aside>
  );
}
