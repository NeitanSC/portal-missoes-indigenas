import { createClient } from "@/lib/supabase/server";
import { PostList } from "@/components/dashboard/PostList";
import { ButtonLink } from "@/components/ui/Button";
import type { Post } from "@/types/database";

export default async function PostsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: posts } = await supabase
    .from("posts")
    .select("*")
    .eq("author_id", user!.id)
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold text-stone-900">Minhas postagens</h1>
        <ButtonLink href="/dashboard/posts/new" size="sm">
          Nova postagem
        </ButtonLink>
      </div>
      <PostList posts={(posts ?? []) as Post[]} />
    </div>
  );
}
