import { isSafeImageUrl } from "@/lib/utils/sanitize";
import type { Missionary } from "@/types/database";

interface MissionariesSectionProps {
  missionaries: Missionary[];
}

export function MissionariesSection({ missionaries }: MissionariesSectionProps) {
  return (
    <section id="missoes" className="scroll-mt-24 bg-stone-50 py-16">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold text-stone-900">Nossas Missões</h2>
          <p className="mt-2 text-stone-600">
            Conheça os missionários e os locais onde servem.
          </p>
        </div>

        {missionaries.length === 0 ? (
          <p className="text-center text-stone-500">
            Em breve teremos perfis de missionários disponíveis.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {missionaries.map((missionary) => (
              <article
                key={missionary.id}
                className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm"
              >
                <div className="aspect-[4/3] bg-stone-200">
                  {isSafeImageUrl(missionary.photo_url) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={missionary.photo_url!}
                      alt={`Foto de ${missionary.name}`}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-stone-400">
                      Sem foto
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-semibold text-stone-900">
                    {missionary.name}
                  </h3>
                  <p className="mt-1 text-sm text-emerald-800">{missionary.location}</p>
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
