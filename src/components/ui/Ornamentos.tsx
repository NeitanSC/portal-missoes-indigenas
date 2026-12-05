import { cn } from "@/lib/utils/cn";

/** Canto em grafismo geométrico: duas linhas em "L" com losangos na quina. */
function Canto({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" className={className} aria-hidden>
      <path d="M2 40 V2 H40" strokeWidth="1.5" />
      <path d="M9 30 V9 H30" strokeWidth="1" strokeOpacity=".7" />
      <path d="M2 46 V44 M46 2 H44" strokeWidth="1.5" />
      <path d="M16 9 L20 13 L16 17 L12 13 Z" fill="currentColor" stroke="none" transform="translate(0 0)" />
      <path d="M9 16 L13 20 L9 24 L5 20 Z" fill="currentColor" fillOpacity=".6" stroke="none" />
      <path d="M24 5 L27 8 L24 11 L21 8 Z" fill="currentColor" fillOpacity=".6" stroke="none" />
    </svg>
  );
}

interface CantosProps {
  /** Cor (via text-*) e opacidade dos cantos. */
  className?: string;
  /** Tamanho de cada canto. */
  size?: string;
  /** Distância da borda. */
  inset?: string;
}

/** Quatro cantos decorativos posicionados sobre o elemento pai (que precisa ser relative). */
export function Cantos({ className, size = "h-10 w-10", inset = "2" }: CantosProps) {
  const pos = {
    "2": ["left-2 top-2", "right-2 top-2", "bottom-2 left-2", "bottom-2 right-2"],
    "3": ["left-3 top-3", "right-3 top-3", "bottom-3 left-3", "bottom-3 right-3"],
    "5": ["left-5 top-5", "right-5 top-5", "bottom-5 left-5", "bottom-5 right-5"],
  }[inset] ?? ["left-2 top-2", "right-2 top-2", "bottom-2 left-2", "bottom-2 right-2"];

  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0", className)}>
      <Canto className={cn("absolute", pos[0], size)} />
      <Canto className={cn("absolute -scale-x-100", pos[1], size)} />
      <Canto className={cn("absolute -scale-y-100", pos[2], size)} />
      <Canto className={cn("absolute -scale-100", pos[3], size)} />
    </div>
  );
}

/** Divisor de seção: linhas com losangos ao centro. */
export function Divisor({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("flex items-center justify-center gap-3 text-amber-600/70", className)}>
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-current sm:w-32" />
      <svg viewBox="0 0 40 12" className="h-3 w-10" fill="currentColor">
        <path d="M6 6 L10 2 L14 6 L10 10 Z" fillOpacity=".5" />
        <path d="M14 6 L20 0 L26 6 L20 12 Z" />
        <path d="M26 6 L30 2 L34 6 L30 10 Z" fillOpacity=".5" />
      </svg>
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-current sm:w-32" />
    </div>
  );
}
