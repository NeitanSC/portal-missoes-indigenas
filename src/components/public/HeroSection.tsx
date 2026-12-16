import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import type { PublicMissionary } from "@/types/database";

interface HeroSectionProps {
  missionaries: PublicMissionary[];
}

/** Abertura do portal: chamada principal e, ao lado, onde cada missionário serve hoje. */
export function HeroSection({ missionaries }: HeroSectionProps) {
  const fields = missionaries.slice(0, 5);

  return (
    <section className="relative overflow-hidden bg-campo">
      <div className="faixa-pintura absolute inset-y-0 left-0 hidden w-7 bg-jenipapo md:block" aria-hidden />
      <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:py-24 md:pl-16 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <div>
          <h1 className="max-w-2xl font-display text-[2.6rem] font-bold leading-[1.05] text-jenipapo text-balance dark:text-stone-900 sm:text-6xl">
            Acompanhe o trabalho missionário entre os povos indígenas
          </h1>
          <p className="mt-6 max-w-xl text-xl leading-relaxed text-stone-700">
            Conheça os missionários, ore pelas aldeias e receba notícias direto do campo.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
            <ButtonLink href="#missoes" size="lg">
              Conhecer os missionários
            </ButtonLink>
            <a
              href="#atualizacoes"
              className="font-medium text-mata underline decoration-palha decoration-2 underline-offset-4 hover:decoration-mata"
            >
              Ver as atualizações
            </a>
          </div>
        </div>

        {fields.length > 0 && (
          <div className="border-l-2 border-palha pl-6">
            <h2 className="font-display text-lg font-bold text-urucum">Onde servimos</h2>
            <ul className="mt-4 space-y-4">
              {fields.map((m) => (
                <li key={m.id}>
                  <Link href={`/missionarios/${m.id}`} className="group block">
                    <span className="block font-display text-xl font-bold text-jenipapo group-hover:text-mata dark:text-stone-900">
                      {m.people_group ? `Povo ${m.people_group}` : m.location}
                    </span>
                    <span className="text-stone-600">
                      {m.people_group ? `${m.location} · ` : ""}
                      {m.name}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
