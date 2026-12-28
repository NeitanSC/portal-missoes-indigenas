import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { Cocar } from "@/components/ui/Cocar";
import { HEADER_OFFSET } from "@/components/layout/Header";
import type { PublicMissionary } from "@/types/database";

interface HeroSectionProps {
  missionaries: PublicMissionary[];
}

/** Conta os povos distintos atendidos pelos missionários cadastrados */
function countPeoples(missionaries: PublicMissionary[]) {
  return new Set(missionaries.map((m) => m.people_group?.trim().toLowerCase()).filter(Boolean)).size;
}

/** Abertura do portal: chamada principal, o cocar em destaque e onde cada missionário serve hoje */
export function HeroSection({ missionaries }: HeroSectionProps) {
  const fields = missionaries.slice(0, 4);
  const peopleCount = countPeoples(missionaries);

  return (
    <section className={`text-on-dark relative isolate overflow-hidden bg-jenipapo text-white ${HEADER_OFFSET}`}>
      <div className="bg-trancado absolute inset-0 -z-10" aria-hidden />
      {/* Luz quente atrás do cocar, como fogo de aldeia ao entardecer */}
      <div
        className="absolute -right-40 bottom-[-30%] -z-10 h-[46rem] w-[46rem] rounded-full bg-[radial-gradient(closest-side,rgb(168_54_30/0.55),rgb(168_54_30/0.12)_55%,transparent)]"
        aria-hidden
      />

      <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-16 pt-14 sm:pt-20 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-4 lg:pb-24">
        <div className="relative z-10">
          <h1 className="font-display text-[2.9rem] font-bold leading-[0.98] text-balance sm:text-7xl lg:text-[5.4rem]">
            Acompanhe a missão entre os povos{" "}
            <em className="font-medium text-palha">indígenas</em>
          </h1>
          <p className="mt-7 max-w-lg text-xl leading-relaxed text-stone-300 dark:text-stone-600">
            Conheça os missionários, ore pelas aldeias e receba notícias direto do campo.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <ButtonLink href="#missoes" size="lg" variant="accent">
              Conhecer os missionários
            </ButtonLink>
            <ButtonLink href="#atualizacoes" size="lg" variant="outlineLight">
              Ver as atualizações
            </ButtonLink>
          </div>

          {missionaries.length > 0 && (
            <dl className="mt-12 flex gap-10 border-t border-white/10 pt-6">
              <div>
                <dt className="text-stone-400 dark:text-stone-500">Missionários</dt>
                <dd className="font-display text-5xl font-bold text-white">{missionaries.length}</dd>
              </div>
              {peopleCount > 0 && (
                <div>
                  <dt className="text-stone-400 dark:text-stone-500">{peopleCount === 1 ? "Povo" : "Povos"} alcançados</dt>
                  <dd className="font-display text-5xl font-bold text-white">{peopleCount}</dd>
                </div>
              )}
            </dl>
          )}
        </div>

        <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
          <Cocar className="w-full drop-shadow-[0_30px_40px_rgb(0_0_0/0.45)]" />

          {fields.length > 0 && (
            <div className="relative mt-4 rounded-3xl bg-white/[0.07] p-5 ring-1 ring-white/15 backdrop-blur-md sm:mx-8 sm:p-6 lg:animate-[flutua_7s_ease-in-out_infinite]">
              <h2 className="font-display text-lg font-bold text-palha">Onde servimos</h2>
              <ul className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                {fields.map((m) => (
                  <li key={m.id}>
                    <Link href={`/missionarios/${m.id}`} className="group block rounded-xl">
                      <span className="block font-display text-lg font-bold leading-tight text-white transition-colors group-hover:text-palha">
                        {m.people_group ? `Povo ${m.people_group}` : m.location}
                      </span>
                      <span className="text-sm text-stone-400 dark:text-stone-500">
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
      </div>

      <div className="faixa-contas-clara h-2.5 opacity-80" aria-hidden />
    </section>
  );
}
