import Link from "next/link";
import { SectionHeading } from "@/components/public/SectionHeading";
import { MissionaryPhoto } from "@/components/public/MissionaryPhoto";
import { Cantos } from "@/components/ui/Ornamentos";
import type { PublicMissionary } from "@/types/database";

interface MissionariesSectionProps {
  missionaries: PublicMissionary[];
}

export function MissionariesSection({ missionaries }: MissionariesSectionProps) {
  return (
    <section id="missoes" className="bg-grafismo-suave scroll-mt-20 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4">
        <SectionHeading
          eyebrow="Quem está no campo"
          title="Missionários"
          description="Conheça quem serve entre os povos indígenas, onde cada um atua e como apoiar."
        />

        {missionaries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-surface px-6 py-14 text-center text-stone-500">
            Em breve teremos os perfis dos missionários por aqui.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {missionaries.map((missionary, i) => (
              <Link
                key={missionary.id}
                href={`/missionarios/${missionary.id}`}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-surface p-1.5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-emerald-900">
                  <MissionaryPhoto
                    name={missionary.name}
                    url={missionary.photo_url}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                    priority={i < 3}
                    className="transition-transform duration-500 group-hover:scale-105"
                  />
                  <Cantos className="text-amber-200/80 drop-shadow" size="h-8 w-8" />
                </div>
                <div className="flex flex-1 flex-col px-4 pb-4 pt-4">
                  <h3 className="font-display text-xl font-semibold text-stone-900">{missionary.name}</h3>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-emerald-800">
                    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                      <path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z" />
                      <circle cx="12" cy="10" r="2.5" />
                    </svg>
                    {missionary.location}
                  </p>
                  {(missionary.people_group || missionary.organization) && (
                    <p className="mt-1 text-xs text-stone-500">
                      {[missionary.people_group, missionary.organization].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  {missionary.bio && (
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-stone-600">{missionary.bio}</p>
                  )}
                  <div className="mt-auto flex items-end justify-between pt-4">
                    <div className="faixa-grafismo h-2 w-16 opacity-60" aria-hidden />
                    <span className="text-sm font-medium text-emerald-700 group-hover:underline">
                      Ver perfil e apoiar →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
