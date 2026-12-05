import { isSafeImageUrl } from "@/lib/utils/sanitize";
import { SectionHeading } from "@/components/public/SectionHeading";
import { Cantos } from "@/components/ui/Ornamentos";
import type { Missionary } from "@/types/database";

interface MissionariesSectionProps {
  missionaries: Missionary[];
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export function MissionariesSection({ missionaries }: MissionariesSectionProps) {
  return (
    <section id="missoes" className="bg-grafismo-suave scroll-mt-20 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4">
        <SectionHeading
          eyebrow="Quem está no campo"
          title="Missionários"
          description="Conheça quem serve entre os povos indígenas e onde cada um atua."
        />

        {missionaries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-surface px-6 py-14 text-center text-stone-500">
            Em breve teremos os perfis dos missionários por aqui.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {missionaries.map((missionary) => (
              <article
                key={missionary.id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-surface p-1.5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-emerald-900">
                  {isSafeImageUrl(missionary.photo_url) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={missionary.photo_url!}
                      alt={`Foto de ${missionary.name}`}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="bg-grafismo flex h-full items-center justify-center">
                      <span className="font-display text-5xl font-semibold text-amber-200/90">
                        {initials(missionary.name)}
                      </span>
                    </div>
                  )}
                  <Cantos className="text-amber-200/80 drop-shadow" size="h-8 w-8" />
                </div>
                <div className="flex flex-1 flex-col px-4 pb-4 pt-4">
                  <h3 className="font-display text-xl font-semibold text-stone-900">
                    {missionary.name}
                  </h3>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-emerald-800">
                    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                      <path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z" />
                      <circle cx="12" cy="10" r="2.5" />
                    </svg>
                    {missionary.location}
                  </p>
                  {missionary.bio && (
                    <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-stone-600">
                      {missionary.bio}
                    </p>
                  )}
                  <div className="faixa-grafismo mt-auto h-2 w-16 pt-4 opacity-60" aria-hidden />
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
