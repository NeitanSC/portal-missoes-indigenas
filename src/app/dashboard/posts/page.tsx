import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PostList } from "@/components/dashboard/PostList";
import { Button } from "@/components/ui/Button";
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
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-stone-900">Minhas postagens</h1>
        <Link href="/dashboard/posts/new">
          <Button size="sm">Nova postagem</Button>
        </Link>
      </div>
      <PostList posts={(posts ?? []) as Post[]} />
    </div>
  );
}
