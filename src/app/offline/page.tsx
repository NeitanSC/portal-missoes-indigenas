import type { Metadata } from "next";
import { Logo } from "@/components/layout/Header";
import { Divisor } from "@/components/ui/Ornamentos";

export const metadata: Metadata = { title: "Sem conexão", robots: { index: false } };

export default function OfflinePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <Logo className="mb-10" />
      <h1 className="font-display text-3xl font-semibold text-stone-900">Você está sem internet</h1>
      <p className="mt-3 max-w-md text-stone-600">
        Esta página ainda não foi guardada no aparelho. As páginas que você já abriu continuam
        disponíveis. Assim que a conexão voltar, é só recarregar.
      </p>
      <Divisor className="mt-8" />
    </main>
  );
}
