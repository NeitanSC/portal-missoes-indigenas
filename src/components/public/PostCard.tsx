import Image from "next/image";
import Link from "next/link";
import { isSafeImageUrl } from "@/lib/utils/sanitize";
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
      <div className="relative mt-4 aspect-[4/3] overflow-hidden rounded-2xl bg-stone-100 sm:aspect-[16/9]">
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
        <li key={url} className="relative aspect-square overflow-hidden rounded-2xl bg-stone-100">
          <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`Abrir foto ${i + 1} em tamanho maior`}>
            <Image
              src={url}
              alt=""
              fill
              sizes="(max-width: 640px) 50vw, 240px"
              className="object-cover"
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
      className={`relative overflow-hidden rounded-3xl bg-surface p-6 shadow-[0_18px_40px_-30px_rgb(26_36_33/0.6)] ring-1 ring-stone-200 transition-shadow hover:shadow-[0_24px_50px_-26px_rgb(26_36_33/0.6)] sm:p-8 ${
        isPrayer ? "ring-urucum/30" : ""
      }`}
    >
      {isPrayer && <div className="absolute inset-y-0 left-0 w-1.5 bg-urucum" aria-hidden />}
      <header className="mb-3">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-stone-500">
          <span
            className={`rounded-full px-3 py-1 text-sm ${
              isPrayer ? "bg-urucum/10 font-bold text-urucum" : "bg-mata/10 font-medium text-mata"
            }`}
          >
            {POST_KIND_LABEL[post.kind ?? "atualizacao"]}
          </span>
          <time dateTime={post.created_at}>{formatDate(post.created_at)}</time>
        </p>
        <h3 className="mt-3 font-display text-2xl font-bold leading-snug text-jenipapo dark:text-stone-900 sm:text-[1.7rem]">
          {post.title}
        </h3>
        {showMissionary && post.missionaries && (
          <p className="mt-1 text-stone-600">
            <Link href={`/missionarios/${post.missionaries.id}`} className="font-medium text-mata hover:underline">
              {post.missionaries.name}
            </Link>
            , {post.missionaries.location}
          </p>
        )}
      </header>
      <p className="max-w-[68ch] whitespace-pre-wrap text-lg leading-relaxed text-stone-700">{post.content}</p>
      <PostGallery urls={(post.media_urls ?? []).filter(isSafeImageUrl)} title={post.title} />
    </article>
  );
}
