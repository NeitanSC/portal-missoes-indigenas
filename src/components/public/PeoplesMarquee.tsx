import type { PublicMissionary } from "@/types/database";

interface PeoplesMarqueeProps {
  missionaries: PublicMissionary[];
}

/** Lista os povos atendidos sem repetição, na ordem em que aparecem */
function uniquePeoples(missionaries: PublicMissionary[]) {
  const seen = new Map<string, string>();
  for (const m of missionaries) {
    const name = m.people_group?.trim();
    if (name && !seen.has(name.toLowerCase())) seen.set(name.toLowerCase(), name);
  }
  return [...seen.values()];
}

/** Faixa contínua com o nome de cada povo, chamando o visitante a orar por eles */
export function PeoplesMarquee({ missionaries }: PeoplesMarqueeProps) {
  const peoples = uniquePeoples(missionaries);
  if (peoples.length === 0) return null;

  // Repete a lista até preencher telas largas; a segunda metade garante o laço sem emenda
  const repeat = Math.max(2, Math.ceil(8 / peoples.length));
  const track = Array.from({ length: repeat }, () => peoples).flat();

  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {track.map((name, i) => (
        <li key={`${name}-${i}`} className="flex items-center">
          <span className="whitespace-nowrap px-6 font-display text-2xl font-bold italic text-jenipapo sm:text-3xl">
            Ore pelo povo {name}
          </span>
          <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0 text-urucum" aria-hidden>
            <path d="M10 0 L20 10 L10 20 L0 10 Z" fill="currentColor" />
          </svg>
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-label="Povos atendidos" className="overflow-hidden bg-palha py-5">
      <div className="flex w-max animate-[faixa-rola_40s_linear_infinite] hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}
