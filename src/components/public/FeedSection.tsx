import { SectionHeading } from "@/components/public/SectionHeading";
import { PostCard } from "@/components/public/PostCard";
import type { PostWithAuthor } from "@/types/database";

interface FeedSectionProps {
  posts: PostWithAuthor[];
}

export function FeedSection({ posts }: FeedSectionProps) {
  return (
    <section id="atualizacoes" className="scroll-mt-20 border-t border-stone-200 bg-background py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-4">
        <SectionHeading
          title="Atualizações e pedidos de oração"
          description="Relatos, novidades das aldeias e motivos para orar, enviados pelos próprios missionários."
        />

        {posts.length === 0 ? (
          <p className="border-l-2 border-palha py-2 pl-5 text-lg text-stone-600">
            Nenhuma atualização publicada ainda.
          </p>
        ) : (
          <ol className="divide-y divide-stone-200 border-y border-stone-200">
            {posts.map((post) => (
              <li key={post.id}>
                <PostCard post={post} />
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
