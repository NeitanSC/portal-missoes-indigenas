import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Política de privacidade",
  description: "Como o Portal de Missões Indígenas trata os dados das pessoas que usam o site.",
};

export default function PrivacidadePage() {
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16">
        <h1 className="font-display text-4xl font-semibold text-stone-900">
          Política de privacidade
        </h1>
        <p className="mt-2 text-sm text-stone-500">Atualizada em dezembro de 2026.</p>

        <div className="mt-10 space-y-8 leading-relaxed text-stone-700">
          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-stone-900">Quem visita o site</h2>
            <p>
              A parte pública do portal pode ser lida sem cadastro. Não usamos
              cookies de publicidade nem ferramentas de rastreamento de terceiros.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-stone-900">
              Missionários e administradores
            </h2>
            <p>
              Só entra no painel quem a administração liberou. Para isso
              guardamos o e-mail da pessoa e a sua permissão (missionário ou
              administrador). O login é feito por um link enviado ao e-mail ou
              pela conta Google; do Google recebemos apenas nome, e-mail e foto
              do perfil, e nunca a senha.
            </p>
            <p>
              Um cookie de sessão mantém a pessoa conectada. Ele é necessário
              para o painel funcionar e não é usado para mais nada.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-stone-900">O que é publicado</h2>
            <p>
              Nome, local de atuação, biografia, foto e as postagens dos
              missionários aparecem publicamente no site. E-mail e telefone de
              contato ficam visíveis só para a administração.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-stone-900">Onde os dados ficam</h2>
            <p>
              Os dados ficam no Supabase (banco de dados e arquivos) e o site é
              hospedado na Vercel. Os e-mails de acesso são enviados pela Brevo.
              Não vendemos nem compartilhamos dados com mais ninguém.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-stone-900">Seus direitos</h2>
            <p>
              Conforme a LGPD, você pode pedir para ver, corrigir ou apagar os
              seus dados. Basta falar com a administração do portal.
            </p>
          </section>
        </div>

        <Link href="/" className="mt-12 inline-block font-medium text-emerald-700 hover:text-emerald-900">
          ← Voltar ao início
        </Link>
      </main>
      <Footer />
    </>
  );
}
