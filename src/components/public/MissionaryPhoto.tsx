import Image from "next/image";
import { isSafeImageUrl } from "@/lib/utils/sanitize";

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

/** Foto do missionário ou, sem foto, as iniciais sobre o grafismo. */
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
    <div className="bg-grafismo flex h-full items-center justify-center bg-jenipapo">
      <span className="font-display text-5xl font-bold text-palha">{initials(name)}</span>
    </div>
  );
}
