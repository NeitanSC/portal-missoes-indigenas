import { SectionHeading } from "@/components/public/SectionHeading";
import { PostCard } from "@/components/public/PostCard";
import { Divisor } from "@/components/ui/Ornamentos";
import type { PostWithAuthor } from "@/types/database";

interface FeedSectionProps {
  posts: PostWithAuthor[];
}

export function FeedSection({ posts }: FeedSectionProps) {
  return (
    <section id="atualizacoes" className="relative scroll-mt-20 border-t border-stone-200 bg-surface py-16 sm:py-24">
      <Divisor className="absolute inset-x-0 top-0 -translate-y-1/2" />
      <div className="mx-auto max-w-3xl px-4">
        <SectionHeading
          eyebrow="Notícias do campo"
          title="Atualizações e pedidos de oração"
          description="Relatos, novidades das aldeias e motivos para orar, enviados pelos próprios missionários."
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
                <PostCard post={post} />
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
