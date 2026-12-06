import Image from "next/image";
import Link from "next/link";
import { isSafeImageUrl } from "@/lib/utils/sanitize";
import { Cantos } from "@/components/ui/Ornamentos";
import { POST_KIND_LABEL, type PostWithAuthor } from "@/types/database";

function formatDate(dateString: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(dateString));
}

function PostGallery({ urls, title }: { urls: string[]; title: string }) {
  if (urls.length === 0) return null;
  if (urls.length === 1) {
    return (
      <div className="relative mt-4 aspect-[4/3] overflow-hidden rounded-lg bg-stone-100 sm:aspect-[16/9]">
        <Image
          src={urls[0]}
          alt={`Foto da postagem: ${title}`}
          fill
          sizes="(max-width: 768px) 100vw, 720px"
          className="object-cover"
        />
      </div>
    );
  }
  return (
    <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
      {urls.map((url, i) => (
        <li key={url} className="relative aspect-square overflow-hidden rounded-lg bg-stone-100">
          <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`Abrir foto ${i + 1} em tamanho maior`}>
            <Image
              src={url}
              alt=""
              fill
              sizes="(max-width: 640px) 50vw, 240px"
              className="object-cover transition-transform hover:scale-105"
            />
          </a>
        </li>
      ))}
    </ul>
  );
}

export function PostCard({ post, showMissionary = true }: { post: PostWithAuthor; showMissionary?: boolean }) {
  const isPrayer = post.kind === "oracao";
  return (
    <article
      className={`relative rounded-2xl border p-5 sm:p-7 ${
        isPrayer ? "border-amber-300/60 bg-amber-50" : "border-stone-200 bg-stone-50/60"
      }`}
    >
      <Cantos className={isPrayer ? "text-amber-600/50" : "text-amber-600/35"} size="h-6 w-6" />
      <header className="mb-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isPrayer ? "bg-amber-400 text-emerald-950" : "bg-emerald-50 text-emerald-800"
            }`}
          >
            {isPrayer ? (
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M12 3v18M7 8h10" />
              </svg>
            ) : (
              <span className="h-1.5 w-1.5 rotate-45 bg-current" aria-hidden />
            )}
            {POST_KIND_LABEL[post.kind ?? "atualizacao"]}
          </span>
          <time dateTime={post.created_at} className="text-xs font-medium uppercase tracking-wider text-stone-500">
            {formatDate(post.created_at)}
          </time>
        </div>
        <h3 className="mt-2 font-display text-2xl font-semibold text-stone-900">{post.title}</h3>
        {showMissionary && post.missionaries && (
          <p className="mt-1 text-sm font-medium text-emerald-800">
            <Link href={`/missionarios/${post.missionaries.id}`} className="hover:underline">
              {post.missionaries.name}
            </Link>{" "}
            — {post.missionaries.location}
          </p>
        )}
      </header>
      <p className="whitespace-pre-wrap leading-relaxed text-stone-700">{post.content}</p>
      <PostGallery urls={(post.media_urls ?? []).filter(isSafeImageUrl)} title={post.title} />
    </article>
  );
}
