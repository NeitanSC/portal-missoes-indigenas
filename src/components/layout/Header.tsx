import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 28 28" className="h-7 w-7 shrink-0 text-mata" aria-hidden>
        <path d="M14 1 L27 14 L14 27 L1 14 Z" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M14 8 L20 14 L14 20 L8 14 Z" fill="var(--urucum)" />
      </svg>
      <span className="font-display text-xl font-bold leading-none text-jenipapo dark:text-stone-900">
        Missões Indígenas
      </span>
    </Link>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Logo />
        <nav aria-label="Principal" className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/#missoes"
            className="hidden rounded-md px-3 py-2 text-stone-700 underline-offset-4 hover:text-mata hover:underline sm:block"
          >
            Missionários
          </Link>
          <Link
            href="/#atualizacoes"
            className="hidden rounded-md px-3 py-2 text-stone-700 underline-offset-4 hover:text-mata hover:underline sm:block"
          >
            Atualizações
          </Link>
          <ThemeToggle />
          <ButtonLink href="/login" size="sm" variant="secondary">
            Entrar
          </ButtonLink>
        </nav>
      </div>
    </header>
  );
}
