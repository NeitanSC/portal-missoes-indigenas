import { isSafeImageUrl } from "@/lib/utils/sanitize";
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
    <section id="atualizacoes" className="scroll-mt-24 py-16">
      <div className="mx-auto max-w-3xl px-4">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold text-stone-900">Atualizações</h2>
          <p className="mt-2 text-stone-600">
            Pedidos de oração, resumos e novidades das tribos.
          </p>
        </div>

        {posts.length === 0 ? (
          <p className="text-center text-stone-500">
            Nenhuma atualização publicada ainda.
          </p>
        ) : (
          <ol className="relative space-y-8 border-l-2 border-emerald-200 pl-8">
            {posts.map((post) => (
              <li key={post.id} className="relative">
                <span className="absolute -left-[41px] top-1 h-4 w-4 rounded-full border-2 border-white bg-emerald-600" />
                <article className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
                  <header className="mb-3">
                    <time className="text-xs uppercase tracking-wide text-stone-500">
                      {formatDate(post.created_at)}
                    </time>
                    <h3 className="mt-1 text-xl font-semibold text-stone-900">
                      {post.title}
                    </h3>
                    {post.missionaries && (
                      <p className="text-sm text-emerald-800">
                        {post.missionaries.name} — {post.missionaries.location}
                      </p>
                    )}
                  </header>
                  <p className="whitespace-pre-wrap text-stone-700">{post.content}</p>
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
