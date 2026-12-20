import Image from "next/image";
import { Cocar } from "@/components/ui/Cocar";
import { isSafeImageUrl } from "@/lib/utils/sanitize";

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

/** Foto do missionário ou, sem foto, as iniciais sobre o trançado com o cocar ao fundo */
export function MissionaryPhoto({
  name,
  url,
  sizes,
  priority = false,
  className = "",
}: {
  name: string;
  url: string | null | undefined;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  if (isSafeImageUrl(url)) {
    return (
      <Image
        src={url!}
        alt={`Foto de ${name}`}
        fill
        sizes={sizes}
        priority={priority}
        className={`object-cover ${className}`}
      />
    );
  }
  return (
    <div className="bg-trancado relative flex h-full flex-col items-center justify-center bg-jenipapo">
      <Cocar animated={false} className="absolute -bottom-[8%] left-1/2 w-[130%] -translate-x-1/2 opacity-20" />
      <span className="relative font-display text-6xl font-bold text-palha">{initials(name)}</span>
    </div>
  );
}
