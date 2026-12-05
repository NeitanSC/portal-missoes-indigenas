import { ButtonLink } from "@/components/ui/Button";
import { Cantos } from "@/components/ui/Ornamentos";

interface HeroSectionProps {
  missionaryCount?: number;
  postCount?: number;
}

export function HeroSection({ missionaryCount = 0, postCount = 0 }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden bg-emerald-950 text-white">
      <div className="bg-grafismo absolute inset-0" aria-hidden />
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.25),transparent_60%)]"
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-3 rounded-2xl border border-amber-300/15 sm:inset-5" aria-hidden />
      <Cantos className="text-amber-300/60" size="h-12 w-12 sm:h-16 sm:w-16" inset="5" />
      <div className="faixa-grafismo absolute inset-x-0 bottom-0 h-2 opacity-70" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-4 py-20 sm:py-28">
        <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 text-xs font-medium uppercase tracking-widest text-amber-200">
          Portal de Missões Indígenas
        </p>
        <h1 className="max-w-3xl font-display text-4xl font-semibold leading-[1.1] text-balance sm:text-6xl">
          Acompanhe o trabalho missionário entre os povos indígenas
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-emerald-100/90">
          Conheça os missionários, ore pelas aldeias e receba notícias direto do
          campo missionário.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <ButtonLink
            href="#missoes"
            size="lg"
            variant="accent"
          >
            Conhecer os missionários
          </ButtonLink>
          <ButtonLink
            href="#atualizacoes"
            size="lg"
            variant="outlineLight"
          >
            Ver atualizações
          </ButtonLink>
        </div>

        {(missionaryCount > 0 || postCount > 0) && (
          <dl className="mt-14 flex gap-10 border-t border-white/10 pt-8">
            <div>
              <dt className="text-xs uppercase tracking-wider text-emerald-300">Missionários</dt>
              <dd className="font-display text-3xl font-semibold">{missionaryCount}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-emerald-300">Atualizações</dt>
              <dd className="font-display text-3xl font-semibold">{postCount}</dd>
            </div>
          </dl>
        )}
      </div>
    </section>
  );
}
