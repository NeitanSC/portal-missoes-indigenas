import Link from "next/link";
import { Cocar } from "@/components/ui/Cocar";

export function Footer() {
  return (
    <footer className="text-on-dark relative mt-auto overflow-hidden bg-jenipapo text-stone-300 dark:text-stone-600">
      <div className="faixa-contas-clara h-2.5 opacity-80" aria-hidden />
      <div className="bg-trancado absolute inset-0 top-2.5" aria-hidden />
      <Cocar animated={false} className="pointer-events-none absolute -bottom-24 -right-24 w-[34rem] opacity-[0.08] sm:-right-10" />

      <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-16">
        <p className="max-w-3xl font-display text-5xl font-bold leading-[1.02] text-white text-balance sm:text-7xl">
          Ore, acompanhe e <em className="font-medium text-palha">envie</em>.
        </p>
        <p className="mt-6 max-w-md text-lg">
          Notícias e pedidos de oração de quem serve entre os povos indígenas.
        </p>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="font-display text-lg font-bold text-white">Portal de Missões Indígenas</p>
          <nav aria-label="Rodapé" className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/#missoes" className="hover:text-palha">Missionários</Link>
            <Link href="/#atualizacoes" className="hover:text-palha">Atualizações</Link>
            <Link href="/privacidade" className="hover:text-palha">Privacidade</Link>
            <span>© {new Date().getFullYear()} Missões Indígenas</span>
          </nav>
        </div>
      </div>
    </footer>
  );
}
