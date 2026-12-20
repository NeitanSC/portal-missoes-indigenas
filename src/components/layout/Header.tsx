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
      <span className="whitespace-nowrap font-display text-lg font-bold leading-none text-jenipapo sm:text-xl dark:text-stone-900">
        Missões Indígenas
      </span>
    </Link>
  );
}

/** Altura ocupada pelo topo flutuante, usada pelas seções que passam por baixo dele */
export const HEADER_OFFSET = "-mt-[68px] pt-[68px]";

/** Topo flutuante em formato de pílula, com fundo translúcido sobre o conteúdo */
export function Header() {
  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-4">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 rounded-full bg-surface/85 pl-5 pr-2 shadow-[0_10px_40px_-14px_rgb(0_0_0/0.45)] ring-1 ring-stone-900/5 backdrop-blur-md dark:ring-white/10">
        <Logo />
        <nav aria-label="Principal" className="flex items-center gap-1 sm:gap-1.5">
          <Link
            href="/#missoes"
            className="hidden rounded-full px-4 py-2 text-stone-700 transition-colors hover:bg-stone-100 hover:text-jenipapo sm:block dark:hover:text-stone-900"
          >
            Missionários
          </Link>
          <Link
            href="/#atualizacoes"
            className="hidden rounded-full px-4 py-2 text-stone-700 transition-colors hover:bg-stone-100 hover:text-jenipapo sm:block dark:hover:text-stone-900"
          >
            Atualizações
          </Link>
          <ThemeToggle />
          <ButtonLink href="/login" size="md" variant="dark">
            Entrar
          </ButtonLink>
        </nav>
      </div>
    </header>
  );
}
