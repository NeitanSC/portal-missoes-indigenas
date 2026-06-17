"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updatePost, uploadImage } from "@/lib/actions";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import type { Missionary, Post } from "@/types/database";

interface PostEditFormProps {
  post: Post;
  missionaries: Missionary[];
}

export function PostEditForm({ post, missionaries }: PostEditFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState(post.image_url ?? "");
  const [isPending, startTransition] = useTransition();
  const [isUploading, setIsUploading] = useState(false);

  async function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    const result = await uploadImage(formData, "post-images");
    setIsUploading(false);

    if (result.error) {
      setError(result.error);
      return;
    }
    if (result.url) setImageUrl(result.url);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    formData.set("id", post.id);
    if (imageUrl) formData.set("image_url", imageUrl);

    startTransition(async () => {
      const result = await updatePost(formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      router.push("/dashboard/posts");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <Alert variant="error">{error}</Alert>}

      <Input name="title" label="Título" required defaultValue={post.title} maxLength={200} />
      <Textarea
        name="content"
        label="Conteúdo"
        required
        rows={8}
        defaultValue={post.content}
        maxLength={10000}
      />

      {missionaries.length > 0 && (
        <div className="space-y-1">
          <label htmlFor="missionary_id" className="block text-sm font-medium text-stone-700">
            Missionário (opcional)
          </label>
          <select
            id="missionary_id"
            name="missionary_id"
            defaultValue={post.missionary_id ?? ""}
            className="w-full rounded-lg border border-stone-300 px-3 py-2"
          >
            <option value="">Nenhum</option>
            {missionaries.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} — {m.location}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="space-y-1">
        <label htmlFor="image" className="block text-sm font-medium text-stone-700">
          Imagem
        </label>
        <input
          id="image"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleImageChange}
          disabled={isUploading}
          className="block w-full text-sm"
        />
        {imageUrl && <p className="text-sm text-emerald-700">Imagem definida.</p>}
      </div>

      <Button type="submit" isLoading={isPending}>
        Salvar alterações
      </Button>
    </form>
  );
}
