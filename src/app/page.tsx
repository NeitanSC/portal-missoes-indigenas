import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/public/HeroSection";
import { MissionariesSection } from "@/components/public/MissionariesSection";
import { FeedSection } from "@/components/public/FeedSection";
import { createClient } from "@/lib/supabase/server";
import { VersesCarousel } from "@/components/public/VersesCarousel";
import { PeoplesMarquee } from "@/components/public/PeoplesMarquee";
import { PUBLIC_MISSIONARY_COLUMNS, type PostWithAuthor, type PublicMissionary } from "@/types/database";

export const revalidate = 60;

async function getPublicData() {
  const supabase = await createClient();

  const [missionariesResult, postsResult] = await Promise.all([
    supabase
      .from("missionaries")
      .select(PUBLIC_MISSIONARY_COLUMNS)
      .order("name", { ascending: true }),
    supabase
      .from("posts")
      .select(
        `
        id, author_id, missionary_id, title, content, media_urls, kind, created_at, updated_at,
        missionaries ( id, name, location )
      `
      )
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  return {
    missionaries: (missionariesResult.data ?? []) as unknown as PublicMissionary[],
    posts: (postsResult.data ?? []) as unknown as PostWithAuthor[],
  };
}

export default async function HomePage() {
  const { missionaries, posts } = await getPublicData();

  return (
    <>
      <Header />
      <main>
        <HeroSection missionaries={missionaries} />
        <PeoplesMarquee missionaries={missionaries} />
        <MissionariesSection missionaries={missionaries} />
        <VersesCarousel />
        <FeedSection posts={posts} />
      </main>
      <Footer />
    </>
  );
}
