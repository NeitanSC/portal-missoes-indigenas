import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto bg-jenipapo text-stone-300 dark:text-stone-600">
      <div className="faixa-grafismo h-2 opacity-70" aria-hidden />
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-on-dark font-display text-xl font-bold text-white">Portal de Missões Indígenas</p>
          <p className="mt-1 max-w-sm">
            Notícias e pedidos de oração de quem serve entre os povos indígenas.
          </p>
        </div>
        <p className="text-sm">
          © {new Date().getFullYear()} Missões Indígenas ·{" "}
          <Link href="/privacidade" className="underline underline-offset-2 hover:text-palha">
            Privacidade
          </Link>
        </p>
      </div>
    </footer>
  );
}
