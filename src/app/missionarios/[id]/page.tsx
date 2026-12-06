import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MissionaryPhoto } from "@/components/public/MissionaryPhoto";
import { PostCard } from "@/components/public/PostCard";
import { SupportBox } from "@/components/public/SupportBox";
import { Cantos, Divisor } from "@/components/ui/Ornamentos";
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
        <section className="relative overflow-hidden bg-emerald-950 text-white">
          <div className="bg-grafismo absolute inset-0" aria-hidden />
          <div className="faixa-grafismo absolute inset-x-0 bottom-0 h-2 opacity-70" aria-hidden />
          <div className="relative mx-auto grid max-w-5xl gap-8 px-4 py-12 sm:grid-cols-[220px_1fr] sm:items-center sm:py-16">
            <div className="relative mx-auto aspect-square w-48 overflow-hidden rounded-2xl bg-emerald-900 ring-4 ring-amber-300/20 sm:w-full">
              <MissionaryPhoto name={missionary.name} url={missionary.photo_url} sizes="220px" priority />
              <Cantos className="text-amber-200/80 drop-shadow" size="h-7 w-7" />
            </div>
            <div className="text-center sm:text-left">
              <Link href="/#missoes" className="text-sm text-emerald-200 hover:text-white">
                ← Todos os missionários
              </Link>
              <h1 className="mt-3 font-display text-4xl font-semibold leading-tight sm:text-5xl">{missionary.name}</h1>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-emerald-100 sm:justify-start">
                <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
                {missionary.location}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                {missionary.people_group && (
                  <span className="rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 text-xs font-medium text-amber-200">
                    Povo {missionary.people_group}
                  </span>
                )}
                {missionary.organization && (
                  <span className="rounded-full border border-white/20 px-3 py-1 text-xs font-medium text-emerald-100">
                    {missionary.organization}
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 lg:grid-cols-[1fr_340px]">
          <div className="space-y-10">
            {missionary.bio && (
              <section>
                <h2 className="font-display text-2xl font-semibold text-stone-900">Sobre</h2>
                <p className="mt-3 whitespace-pre-wrap leading-relaxed text-stone-700">{missionary.bio}</p>
              </section>
            )}

            <section>
              <h2 className="font-display text-2xl font-semibold text-stone-900">Mural</h2>
              <p className="mt-1 text-sm text-stone-500">
                {posts.length === 0
                  ? "Ainda sem publicações."
                  : `${posts.length} publicação(ões)${prayers ? `, ${prayers} pedido(s) de oração` : ""}.`}
              </p>
              <div className="mt-6 space-y-6">
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} showMissionary={false} />
                ))}
              </div>
            </section>
          </div>

          <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <SupportBox
              name={missionary.name}
              pixKey={missionary.pix_key}
              supportUrl={missionary.support_url}
              organization={missionary.organization}
            />
            <div className="rounded-2xl border border-stone-200 bg-surface p-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">Ore por este trabalho</p>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                Acompanhe os pedidos de oração no mural e interceda por {missionary.name.split(" ")[0]}, pela
                família e pelo povo atendido.
              </p>
              <Divisor className="mt-4" />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
