import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Header, HEADER_OFFSET } from "@/components/layout/Header";
import { Cocar } from "@/components/ui/Cocar";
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
        <section className={`text-on-dark relative isolate overflow-hidden bg-jenipapo text-white ${HEADER_OFFSET}`}>
          <div className="bg-trancado absolute inset-0 -z-10" aria-hidden />
          <Cocar
            animated={false}
            className="pointer-events-none absolute -bottom-20 -right-28 -z-10 hidden w-[40rem] opacity-[0.12] md:block"
          />
          <div className="mx-auto grid max-w-5xl gap-8 px-4 pb-14 pt-12 sm:grid-cols-[240px_1fr] sm:items-end sm:pb-20 sm:pt-16">
            <div className="relative mx-auto aspect-square w-52 overflow-hidden rounded-3xl bg-jenipapo shadow-[0_30px_60px_-30px_rgb(0_0_0/0.8)] ring-1 ring-palha/40 sm:w-full">
              <MissionaryPhoto name={missionary.name} url={missionary.photo_url} sizes="240px" priority />
            </div>
            <div className="text-center sm:text-left">
              <Link href="/#missoes" className="text-stone-300 underline-offset-4 hover:text-palha hover:underline dark:text-stone-600">
                Todos os missionários
              </Link>
              <h1 className="mt-3 font-display text-5xl font-bold leading-[1.02] text-white text-balance sm:text-6xl">
                {missionary.name}
              </h1>
              <p className="mt-4 flex flex-wrap items-center justify-center gap-2 text-lg text-stone-300 sm:justify-start dark:text-stone-600">
                {missionary.people_group && (
                  <span className="rounded-full bg-urucum px-3.5 py-1 text-base font-medium text-white dark:text-jenipapo">
                    Povo {missionary.people_group}
                  </span>
                )}
                <span>{missionary.location}</span>
              </p>
              {missionary.organization && <p className="mt-1 text-stone-400 dark:text-stone-500">{missionary.organization}</p>}
            </div>
          </div>
          <div className="faixa-contas-clara h-2.5 opacity-80" aria-hidden />
        </section>

        <div className="mx-auto grid max-w-5xl gap-10 px-4 py-14 lg:grid-cols-[1fr_340px]">
          <div className="space-y-10">
            {missionary.bio && (
              <section>
                <h2 className="font-display text-3xl font-bold text-jenipapo dark:text-stone-900">Sobre</h2>
                <p className="mt-3 max-w-[68ch] whitespace-pre-wrap text-lg leading-relaxed text-stone-700">{missionary.bio}</p>
              </section>
            )}

            <section>
              <h2 className="font-display text-3xl font-bold text-jenipapo dark:text-stone-900">Mural</h2>
              <p className="mt-1 text-stone-500">
                {posts.length === 0
                  ? "Ainda sem publicações."
                  : `${posts.length} ${posts.length === 1 ? "publicação" : "publicações"}${
                      prayers ? `, ${prayers} ${prayers === 1 ? "pedido" : "pedidos"} de oração` : ""
                    }.`}
              </p>
              {posts.length > 0 && (
                <div className="mt-5 space-y-5">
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
            <div className="rounded-3xl bg-surface p-6 ring-1 ring-stone-200">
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
