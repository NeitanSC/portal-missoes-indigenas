import Link from "next/link";
import { SectionHeading } from "@/components/public/SectionHeading";
import { MissionaryPhoto } from "@/components/public/MissionaryPhoto";
import type { PublicMissionary } from "@/types/database";

interface MissionariesSectionProps {
  missionaries: PublicMissionary[];
}

export function MissionariesSection({ missionaries }: MissionariesSectionProps) {
  return (
    <section id="missoes" className="scroll-mt-20 bg-surface py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4">
        <SectionHeading
          title="Missionários"
          description="Quem serve entre os povos indígenas, onde cada um atua e como apoiar."
        />

        {missionaries.length === 0 ? (
          <p className="border-l-2 border-palha py-2 pl-5 text-lg text-stone-600">
            Os perfis dos missionários aparecem aqui assim que forem cadastrados.
          </p>
        ) : (
          <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {missionaries.map((missionary, i) => (
              <li key={missionary.id}>
                <Link
                  href={`/missionarios/${missionary.id}`}
                  className="group flex h-full flex-col rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mata focus-visible:ring-offset-4"
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-jenipapo">
                    <MissionaryPhoto
                      name={missionary.name}
                      url={missionary.photo_url}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                      priority={i < 3}
                      className="transition-[filter] duration-300 group-hover:brightness-105"
                    />
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-bold text-jenipapo group-hover:text-mata dark:text-stone-900">
                    {missionary.name}
                  </h3>
                  <p className="mt-1 text-stone-700">
                    {missionary.people_group && <span className="font-medium text-urucum">Povo {missionary.people_group}</span>}
                    {missionary.people_group && " · "}
                    {missionary.location}
                  </p>
                  {missionary.organization && <p className="text-sm text-stone-500">{missionary.organization}</p>}
                  {missionary.bio && (
                    <p className="mt-3 line-clamp-3 leading-relaxed text-stone-600">{missionary.bio}</p>
                  )}
                  <span className="mt-auto pt-4 font-medium text-mata underline decoration-palha decoration-2 underline-offset-4 group-hover:decoration-mata">
                    Ver perfil e apoiar
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
