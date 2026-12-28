import Link from "next/link";
import { SectionHeading } from "@/components/public/SectionHeading";
import { MissionaryPhoto } from "@/components/public/MissionaryPhoto";
import { Revelar } from "@/components/ui/Revelar";
import type { PublicMissionary } from "@/types/database";

interface MissionariesSectionProps {
  missionaries: PublicMissionary[];
}

export function MissionariesSection({ missionaries }: MissionariesSectionProps) {
  return (
    <section id="missoes" className="scroll-mt-20 bg-surface py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4">
        <Revelar>
          <SectionHeading
            title="Missionários"
            description="Quem serve entre os povos indígenas, onde cada um atua e como apoiar."
          />
        </Revelar>

        {missionaries.length === 0 ? (
          <p className="border-l-2 border-palha py-2 pl-5 text-lg text-stone-600">
            Os perfis dos missionários aparecem aqui assim que forem cadastrados.
          </p>
        ) : (
          <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {missionaries.map((missionary, i) => (
              <Revelar as="li" key={missionary.id} delay={(i % 3) * 120}>
                <Link
                  href={`/missionarios/${missionary.id}`}
                  className="group flex h-full flex-col rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mata focus-visible:ring-offset-4"
                >
                  <div className="relative aspect-[5/4] overflow-hidden rounded-3xl bg-jenipapo shadow-[0_24px_50px_-28px_rgb(26_36_33/0.7)] sm:aspect-[4/4.6]">
                    <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.05]">
                      <MissionaryPhoto
                        name={missionary.name}
                        url={missionary.photo_url}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                        priority={i < 3}
                      />
                    </div>
                    {/* Sombra na base para o texto sobre a foto ficar legível */}
                    <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/75 via-black/25 to-transparent" aria-hidden />
                    {missionary.people_group && (
                      <span className="absolute left-4 top-4 rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-medium text-white ring-1 ring-white/25 backdrop-blur-md">
                        Povo {missionary.people_group}
                      </span>
                    )}
                    <div className="absolute inset-x-0 bottom-0 p-6">
                      <h3 className="font-display text-3xl font-bold leading-tight text-white">{missionary.name}</h3>
                      <p className="mt-1 text-stone-200 dark:text-stone-700">
                        {missionary.location}
                        {missionary.organization && ` · ${missionary.organization}`}
                      </p>
                    </div>
                  </div>
                  {missionary.bio && (
                    <p className="mt-5 line-clamp-3 px-1 leading-relaxed text-stone-600">{missionary.bio}</p>
                  )}
                  <span className="mt-auto px-1 pt-4 font-medium text-mata underline decoration-palha decoration-2 underline-offset-4 transition-colors group-hover:decoration-mata">
                    Ver perfil e apoiar
                  </span>
                </Link>
              </Revelar>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
