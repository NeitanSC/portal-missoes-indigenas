import { isSafeImageUrl } from "@/lib/utils/sanitize";
import { SectionHeading } from "@/components/public/SectionHeading";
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
    <section id="missoes" className="scroll-mt-20 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4">
        <SectionHeading
          eyebrow="Quem está no campo"
          title="Nossos missionários"
          description="Conheça quem serve entre os povos indígenas e onde cada um atua."
        />

        {missionaries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center text-stone-500">
            Em breve teremos os perfis dos missionários por aqui.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {missionaries.map((missionary) => (
              <article
                key={missionary.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-emerald-900">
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
                </div>
                <div className="flex flex-1 flex-col p-5">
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
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
