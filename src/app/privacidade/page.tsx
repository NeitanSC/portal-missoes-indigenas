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
            <p>
              A escolha entre modo claro e escuro fica guardada só no seu
              aparelho. Para abrir mais rápido e funcionar com internet fraca, o
              navegador também pode guardar no aparelho cópias das páginas e
              fotos públicas que você já viu. Nada disso é enviado para nós.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-stone-900">Pedidos de acesso</h2>
            <p>
              Quem pede acesso pelo site informa nome, e-mail e, se quiser,
              organização e uma mensagem. Esses dados são vistos apenas pela
              administração do portal, para decidir sobre o pedido, e você recebe
              um aviso por e-mail quando o acesso é liberado.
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
              Aparecem publicamente no site: nome, foto, local de atuação, povo
              atendido, organização, biografia, as postagens e pedidos de oração
              de cada missionário e, quando ele quiser, a chave PIX e o link para
              apoio. O próprio missionário escolhe e pode mudar ou apagar essas
              informações a qualquer momento pelo painel.
            </p>
            <p>
              E-mail e telefone de contato ficam guardados apenas para a
              administração e nunca aparecem no site.
            </p>
            <p>
              Ofertas feitas por PIX ou pelo link da organização vão direto para
              o missionário ou para a organização. O portal não recebe, não
              intermedeia e não guarda dados de pagamento.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-stone-900">Onde os dados ficam</h2>
            <p>
              Os dados ficam no Supabase (banco de dados e arquivos) e o site é
              hospedado na Vercel. Os e-mails de acesso e os avisos são enviados
              pela Brevo. Não vendemos nem compartilhamos dados com mais ninguém.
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
