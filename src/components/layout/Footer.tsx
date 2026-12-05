import Link from "next/link";
import { Divisor } from "@/components/ui/Ornamentos";

export function Footer() {
  return (
    <footer className="mt-auto bg-emerald-950 text-emerald-100">
      <div className="faixa-grafismo h-2 opacity-60" aria-hidden />
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 py-10 text-center text-sm">
        <Divisor className="mb-3 text-amber-400/60" />
        <p className="font-display text-base text-white">Portal de Missões Indígenas</p>
        <p className="text-emerald-200/80">
          Compartilhando o trabalho missionário entre os povos indígenas.
        </p>
        <p className="mt-4 text-xs text-emerald-300/60">
          © {new Date().getFullYear()} · Todos os direitos reservados ·{" "}
          <Link href="/privacidade" className="underline-offset-2 hover:text-emerald-100 hover:underline">
            Privacidade
          </Link>
        </p>
      </div>
    </footer>
  );
}
