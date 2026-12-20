import { SectionHeading } from "@/components/public/SectionHeading";
import { PostCard } from "@/components/public/PostCard";
import { Revelar } from "@/components/ui/Revelar";
import type { PostWithAuthor } from "@/types/database";

interface FeedSectionProps {
  posts: PostWithAuthor[];
}

export function FeedSection({ posts }: FeedSectionProps) {
  return (
    <section id="atualizacoes" className="bg-trancado-suave scroll-mt-20 bg-background py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl gap-4 px-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <Revelar className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            title="Atualizações e pedidos de oração"
            description="Relatos, novidades das aldeias e motivos para orar, enviados pelos próprios missionários."
            className="mb-4"
          />
        </Revelar>

        {posts.length === 0 ? (
          <p className="border-l-2 border-palha py-2 pl-5 text-lg text-stone-600">
            Nenhuma atualização publicada ainda.
          </p>
        ) : (
          <ol className="space-y-5">
            {posts.map((post, i) => (
              <Revelar as="li" key={post.id} delay={Math.min(i, 3) * 80}>
                <PostCard post={post} />
              </Revelar>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
