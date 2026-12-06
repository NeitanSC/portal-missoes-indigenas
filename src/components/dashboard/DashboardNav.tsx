"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { isAdmin } from "@/lib/auth/rbac";
import type { UserRole } from "@/types/database";
import { signOut } from "@/lib/actions";
import { Logo } from "@/components/layout/Header";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

interface DashboardNavProps {
  role: UserRole;
  email: string;
}

const links = [
  { href: "/dashboard", label: "Visão geral" },
  { href: "/dashboard/posts", label: "Minhas postagens" },
  { href: "/dashboard/posts/new", label: "Nova postagem" },
];

const missionarioLinks = [{ href: "/dashboard/perfil", label: "Meu perfil" }];

const adminLinks = [
  { href: "/dashboard/admin/missionaries", label: "Missionários" },
  { href: "/dashboard/admin/users", label: "Usuários" },
];

const roleLabel: Record<UserRole, string> = {
  admin: "Administrador",
  missionario: "Missionário",
  visitante: "Visitante",
};

export function DashboardNav({ role, email }: DashboardNavProps) {
  const pathname = usePathname();
  const items = [...links, ...(isAdmin(role) ? adminLinks : missionarioLinks)];

  return (
    <aside className="sticky top-0 z-40 w-full shrink-0 border-b border-stone-200 bg-surface lg:h-screen lg:w-64 lg:border-b-0 lg:border-r">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3 px-4 py-3 lg:block lg:p-6">
          <Logo />
          <div className="min-w-0 text-right lg:mt-6 lg:text-left">
            <p className="truncate text-xs text-stone-500">{email}</p>
            <p className="text-xs font-medium text-emerald-700">{roleLabel[role]}</p>
          </div>
        </div>

        <nav
          aria-label="Painel"
          className="flex gap-1 overflow-x-auto px-4 pb-3 [scrollbar-width:none] lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-4"
        >
          {items.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-sm transition-colors",
                  active
                    ? "bg-emerald-50 font-medium text-emerald-900"
                    : "text-stone-600 hover:bg-stone-50 hover:text-stone-900"
                )}
              >
                {link.label}
              </Link>
            );
          })}
          <form action={signOut} className="shrink-0 lg:mt-auto lg:border-t lg:border-stone-200 lg:pt-4">
            <button
              type="submit"
              className="whitespace-nowrap rounded-lg px-3 py-2 text-sm text-stone-500 hover:bg-red-50 hover:text-red-700 lg:w-full lg:text-left"
            >
              Sair
            </button>
          </form>
          <ThemeToggle className="shrink-0 lg:mt-2" />
        </nav>
      </div>
    </aside>
  );
}
