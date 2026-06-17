import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";
import { PostEditForm } from "@/components/dashboard/PostEditForm";
import type { Missionary, Post } from "@/types/database";

interface EditPostPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPostPage({ params }: EditPostPageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: post }, { data: missionaries }] = await Promise.all([
    supabase.from("posts").select("*").eq("id", id).single(),
    supabase.from("missionaries").select("*").order("name"),
  ]);

  if (!post) notFound();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-stone-900">Editar postagem</h1>
      <Card className="max-w-2xl">
        <PostEditForm
          post={post as Post}
          missionaries={(missionaries ?? []) as Missionary[]}
        />
      </Card>
    </div>
  );
}
