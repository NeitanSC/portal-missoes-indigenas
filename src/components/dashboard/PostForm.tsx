"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createPost, updatePost } from "@/lib/actions";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { ImageUploader } from "@/components/dashboard/ImageUploader";
import type { Post, PublicMissionary } from "@/types/database";

interface PostFormProps {
  missionaries: PublicMissionary[];
  defaultMissionaryId?: string | null;
  /** Quando informado, o formulário edita esta postagem. */
  post?: Post;
}

export function PostForm({ missionaries, defaultMissionaryId, post }: PostFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isPending, startTransition] = useTransition();
  const isEdit = Boolean(post);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    if (post) formData.set("id", post.id);

    startTransition(async () => {
      const result = isEdit ? await updatePost(formData) : await createPost(formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      router.push("/dashboard/posts");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && <Alert variant="error">{error}</Alert>}

      <Select name="kind" label="Tipo" defaultValue={post?.kind ?? "atualizacao"}>
        <option value="atualizacao">Atualização do campo</option>
        <option value="oracao">Pedido de oração</option>
      </Select>

      <Input
        name="title"
        label="Título"
        required
        maxLength={200}
        defaultValue={post?.title}
        placeholder="Ex.: Pedido de oração pela aldeia…"
      />
      <Textarea
        name="content"
        label="Conteúdo"
        required
        rows={8}
        maxLength={10000}
        defaultValue={post?.content}
      />

      {missionaries.length > 0 && (
        <Select
          name="missionary_id"
          label={missionaries.length === 1 ? "Publicar como" : "Missionário (opcional)"}
          defaultValue={post?.missionary_id ?? defaultMissionaryId ?? (missionaries.length === 1 ? missionaries[0].id : "")}
        >
          {missionaries.length > 1 && <option value="">Nenhum</option>}
          {missionaries.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} — {m.location}
            </option>
          ))}
        </Select>
      )}

      <ImageUploader
        name="media_urls"
        initialUrls={post?.media_urls ?? []}
        onError={setError}
        onUploadingChange={setIsUploading}
      />

      <Button
        type="submit"
        isLoading={isPending}
        disabled={isUploading}
        className="w-full sm:w-auto"
      >
        {isEdit ? "Salvar alterações" : "Publicar"}
      </Button>
    </form>
  );
}
