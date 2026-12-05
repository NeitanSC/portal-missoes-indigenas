import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/public/HeroSection";
import { MissionariesSection } from "@/components/public/MissionariesSection";
import { FeedSection } from "@/components/public/FeedSection";
import { createClient } from "@/lib/supabase/server";
import type { Missionary, PostWithAuthor } from "@/types/database";

export const revalidate = 60;

async function getPublicData() {
  const supabase = await createClient();

  const [missionariesResult, postsResult] = await Promise.all([
    supabase
      .from("missionaries")
      .select("*")
      .order("name", { ascending: true }),
    supabase
      .from("posts")
      .select(
        `
        *,
        missionaries ( name, location )
      `
      )
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  return {
    missionaries: (missionariesResult.data ?? []) as Missionary[],
    posts: (postsResult.data ?? []) as PostWithAuthor[],
  };
}

export default async function HomePage() {
  const { missionaries, posts } = await getPublicData();

  return (
    <>
      <Header />
      <main>
        <HeroSection missionaryCount={missionaries.length} postCount={posts.length} />
        <MissionariesSection missionaries={missionaries} />
        <FeedSection posts={posts} />
      </main>
      <Footer />
    </>
  );
}
