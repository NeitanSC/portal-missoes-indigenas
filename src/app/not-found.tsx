import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-amber-700">Erro 404</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-stone-900">
        Página não encontrada
      </h1>
      <p className="mt-3 max-w-md text-stone-600">
        O endereço pode ter mudado ou a página foi removida.
      </p>
      <ButtonLink href="/" className="mt-8">
        Voltar ao início
      </ButtonLink>
    </main>
  );
}
