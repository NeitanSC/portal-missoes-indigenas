import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MissionaryPhoto } from "@/components/public/MissionaryPhoto";
import { PostCard } from "@/components/public/PostCard";
import { SupportBox } from "@/components/public/SupportBox";
import { createClient } from "@/lib/supabase/server";
import { isSafeImageUrl } from "@/lib/utils/sanitize";
import {
  PUBLIC_MISSIONARY_COLUMNS,
  type PostWithAuthor,
  type PublicMissionary,
} from "@/types/database";

export const revalidate = 60;

interface PageProps {
  params: Promise<{ id: string }>;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const getMissionary = cache(async (id: string) => {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("missionaries")
    .select(PUBLIC_MISSIONARY_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  return data as unknown as PublicMissionary | null;
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const m = await getMissionary(id);
  if (!m) return { title: "Missionário não encontrado" };

  const description =
    m.bio?.slice(0, 160) ??
    `${m.name} serve em ${m.location}${m.people_group ? `, junto ao povo ${m.people_group}` : ""}. Conheça, ore e apoie.`;

  return {
    title: m.name,
    description,
    alternates: { canonical: `/missionarios/${m.id}` },
    openGraph: {
      type: "profile",
      title: `${m.name} · Missões Indígenas`,
      description,
      url: `/missionarios/${m.id}`,
      ...(isSafeImageUrl(m.photo_url) ? { images: [{ url: m.photo_url!, alt: `Foto de ${m.name}` }] } : {}),
    },
  };
}

export default async function MissionaryPage({ params }: PageProps) {
  const { id } = await params;
  const missionary = await getMissionary(id);
  if (!missionary) notFound();

  const supabase = await createClient();
  const { data } = await supabase
    .from("posts")
    .select("id, author_id, missionary_id, title, content, media_urls, kind, created_at, updated_at, missionaries ( id, name, location )")
    .eq("missionary_id", missionary.id)
    .order("created_at", { ascending: false })
    .limit(30);
  const posts = (data ?? []) as unknown as PostWithAuthor[];
  const prayers = posts.filter((p) => p.kind === "oracao").length;

  return (
    <>
      <Header />
      <main className="flex-1">
        <section className="relative overflow-hidden bg-campo">
          <div className="faixa-pintura absolute inset-y-0 left-0 hidden w-7 bg-jenipapo md:block" aria-hidden />
          <div className="relative mx-auto grid max-w-5xl gap-8 px-4 py-12 sm:grid-cols-[220px_1fr] sm:items-end sm:py-16 md:pl-16">
            <div className="relative mx-auto aspect-square w-48 overflow-hidden rounded-sm bg-jenipapo sm:w-full">
              <MissionaryPhoto name={missionary.name} url={missionary.photo_url} sizes="220px" priority />
            </div>
            <div className="text-center sm:text-left">
              <Link href="/#missoes" className="text-stone-600 underline-offset-4 hover:text-mata hover:underline">
                Todos os missionários
              </Link>
              <h1 className="mt-2 font-display text-4xl font-bold leading-tight text-jenipapo dark:text-stone-900 sm:text-5xl">
                {missionary.name}
              </h1>
              <p className="mt-2 text-lg text-stone-700">
                {missionary.people_group && <span className="font-medium text-urucum">Povo {missionary.people_group}</span>}
                {missionary.people_group && " · "}
                {missionary.location}
              </p>
              {missionary.organization && <p className="text-stone-500">{missionary.organization}</p>}
            </div>
          </div>
        </section>

        <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 lg:grid-cols-[1fr_340px]">
          <div className="space-y-10">
            {missionary.bio && (
              <section>
                <h2 className="font-display text-2xl font-bold text-jenipapo dark:text-stone-900">Sobre</h2>
                <p className="mt-3 max-w-[68ch] whitespace-pre-wrap text-lg leading-relaxed text-stone-700">{missionary.bio}</p>
              </section>
            )}

            <section>
              <h2 className="font-display text-2xl font-bold text-jenipapo dark:text-stone-900">Mural</h2>
              <p className="mt-1 text-stone-500">
                {posts.length === 0
                  ? "Ainda sem publicações."
                  : `${posts.length} ${posts.length === 1 ? "publicação" : "publicações"}${
                      prayers ? `, ${prayers} ${prayers === 1 ? "pedido" : "pedidos"} de oração` : ""
                    }.`}
              </p>
              {posts.length > 0 && (
                <div className="mt-4 divide-y divide-stone-200 border-y border-stone-200">
                  {posts.map((post) => (
                    <PostCard key={post.id} post={post} showMissionary={false} />
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <SupportBox
              name={missionary.name}
              pixKey={missionary.pix_key}
              supportUrl={missionary.support_url}
              organization={missionary.organization}
            />
            <div className="border-l-2 border-palha pl-5">
              <h2 className="font-display text-xl font-bold text-jenipapo dark:text-stone-900">Ore por este trabalho</h2>
              <p className="mt-2 leading-relaxed text-stone-600">
                Acompanhe os pedidos de oração no mural e interceda por {missionary.name.split(" ")[0]}, pela
                família e pelo povo atendido.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
