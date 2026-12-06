import { Card } from "@/components/ui/Card";
import { PostForm } from "@/components/dashboard/PostForm";
import { getPostableMissionaries } from "@/lib/data";

export default async function NewPostPage() {
  const missionaries = await getPostableMissionaries();

  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-semibold text-stone-900">Nova postagem</h1>
      <Card className="max-w-2xl">
        <PostForm missionaries={missionaries} />
      </Card>
    </div>
  );
}
