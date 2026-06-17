import Link from "next/link";
import { Button } from "@/components/ui/Button";

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-semibold text-emerald-900">
          Missões Indígenas
        </Link>
        <nav className="flex items-center gap-4">
          <Link
            href="/#missoes"
            className="text-sm text-stone-600 hover:text-emerald-800"
          >
            Missões
          </Link>
          <Link
            href="/#atualizacoes"
            className="text-sm text-stone-600 hover:text-emerald-800"
          >
            Atualizações
          </Link>
          <Link href="/login">
            <Button size="sm" variant="secondary">
              Área restrita
            </Button>
          </Link>
        </nav>
      </div>
    </header>
  );
}
