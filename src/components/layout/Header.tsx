import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 ${className}`}>
      <span
        aria-hidden
        className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-900 text-amber-300"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3 L21 12 L12 21 L3 12 Z" />
          <path d="M12 8 L16 12 L12 16 L8 12 Z" fill="currentColor" />
        </svg>
      </span>
      <span className="font-display text-lg font-semibold leading-none text-emerald-950">
        Missões Indígenas
      </span>
    </Link>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-stone-200/80 bg-surface/85 backdrop-blur">
      <div className="faixa-grafismo absolute inset-x-0 bottom-0 h-1.5 translate-y-full opacity-40" aria-hidden />
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Logo />
        <nav className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/#missoes"
            className="hidden rounded-lg px-3 py-2 text-sm text-stone-600 hover:bg-stone-100 hover:text-emerald-900 sm:block"
          >
            Missionários
          </Link>
          <Link
            href="/#atualizacoes"
            className="hidden rounded-lg px-3 py-2 text-sm text-stone-600 hover:bg-stone-100 hover:text-emerald-900 sm:block"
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
