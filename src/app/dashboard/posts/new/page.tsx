import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";
import { PostForm } from "@/components/dashboard/PostForm";
import type { Missionary } from "@/types/database";

export default async function NewPostPage() {
  const supabase = await createClient();
  const { data: missionaries } = await supabase
    .from("missionaries")
    .select("*")
    .order("name");

  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-semibold text-stone-900">Nova postagem</h1>
      <Card className="max-w-2xl">
        <PostForm missionaries={(missionaries ?? []) as Missionary[]} />
      </Card>
    </div>
  );
}
