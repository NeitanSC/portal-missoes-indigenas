import Link from "next/link";
import { Button } from "@/components/ui/Button";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-stone-900 text-white">
      <div className="mx-auto max-w-6xl px-4 py-24 text-center">
        <p className="mb-4 text-sm font-medium uppercase tracking-widest text-emerald-200">
          Portal de Missões Indígenas
        </p>
        <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
          Acompanhando o trabalho entre os povos originários
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-emerald-100">
          Um espaço para conhecer missionários, orar pelas tribos e receber
          atualizações do campo missionário.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link href="#missoes">
            <Button size="lg" className="bg-white text-emerald-900 hover:bg-emerald-50">
              Ver missões
            </Button>
          </Link>
          <Link href="#atualizacoes">
            <Button size="lg" variant="ghost" className="text-white ring-1 ring-white/40 hover:bg-white/10">
              Ver atualizações
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
