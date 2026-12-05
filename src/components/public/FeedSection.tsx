import { isSafeImageUrl } from "@/lib/utils/sanitize";
import { SectionHeading } from "@/components/public/SectionHeading";
import { Cantos, Divisor } from "@/components/ui/Ornamentos";
import type { PostWithAuthor } from "@/types/database";

interface FeedSectionProps {
  posts: PostWithAuthor[];
}

function formatDate(dateString: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(dateString));
}

function PostGallery({ urls }: { urls: string[] }) {
  if (urls.length === 0) return null;
  if (urls.length === 1) {
    return (
      <div className="mt-4 overflow-hidden rounded-lg">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={urls[0]} alt="" className="max-h-96 w-full object-cover" loading="lazy" />
      </div>
    );
  }
  return (
    <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
      {urls.map((url) => (
        <li key={url} className="aspect-square overflow-hidden rounded-lg bg-stone-100">
          <a href={url} target="_blank" rel="noopener noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="h-full w-full object-cover transition-transform hover:scale-105" loading="lazy" />
          </a>
        </li>
      ))}
    </ul>
  );
}

export function FeedSection({ posts }: FeedSectionProps) {
  return (
    <section id="atualizacoes" className="relative scroll-mt-20 border-t border-stone-200 bg-surface py-16 sm:py-24">
      <Divisor className="absolute inset-x-0 top-0 -translate-y-1/2" />
      <div className="mx-auto max-w-3xl px-4">
        <SectionHeading
          eyebrow="Notícias do campo"
          title="Atualizações"
          description="Pedidos de oração, relatos e novidades das aldeias."
        />

        {posts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 px-6 py-14 text-center text-stone-500">
            Nenhuma atualização publicada ainda.
          </div>
        ) : (
          <ol className="relative space-y-8 border-l-2 border-emerald-100 pl-6 sm:pl-8">
            {posts.map((post) => (
              <li key={post.id} className="relative">
                <span className="absolute -left-[33px] top-6 h-4 w-4 rotate-45 border-2 border-surface bg-amber-500 sm:-left-[41px]" />
                <article className="relative rounded-2xl border border-stone-200 bg-stone-50/60 p-5 sm:p-7">
                  <Cantos className="text-amber-600/35" size="h-6 w-6" />
                  <header className="mb-3">
                    <time dateTime={post.created_at} className="text-xs font-medium uppercase tracking-wider text-stone-500">
                      {formatDate(post.created_at)}
                    </time>
                    <h3 className="mt-1 font-display text-2xl font-semibold text-stone-900">
                      {post.title}
                    </h3>
                    {post.missionaries && (
                      <p className="mt-1 text-sm font-medium text-emerald-800">
                        {post.missionaries.name} — {post.missionaries.location}
                      </p>
                    )}
                  </header>
                  <p className="whitespace-pre-wrap leading-relaxed text-stone-700">{post.content}</p>
                  <PostGallery urls={(post.media_urls ?? []).filter(isSafeImageUrl)} />
                </article>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
