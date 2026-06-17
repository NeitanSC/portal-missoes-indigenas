"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { deletePost } from "@/lib/actions";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { Post } from "@/types/database";

interface PostListProps {
  posts: Post[];
  canDeleteAll?: boolean;
}

function formatDate(dateString: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(dateString));
}

export function PostList({ posts }: PostListProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete(id: string) {
    if (!confirm("Excluir esta postagem?")) return;
    startTransition(async () => {
      await deletePost(id);
      router.refresh();
    });
  }

  if (posts.length === 0) {
    return (
      <p className="text-stone-500">
        Nenhuma postagem ainda.{" "}
        <Link href="/dashboard/posts/new" className="text-emerald-700 underline">
          Criar a primeira
        </Link>
      </p>
    );
  }

  return (
    <ul className="space-y-4">
      {posts.map((post) => (
        <li key={post.id}>
          <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs text-stone-500">{formatDate(post.created_at)}</p>
              <h3 className="font-semibold text-stone-900">{post.title}</h3>
              <p className="line-clamp-2 text-sm text-stone-600">{post.content}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <Link href={`/dashboard/posts/${post.id}/edit`}>
                <Button variant="secondary" size="sm">
                  Editar
                </Button>
              </Link>
              <Button
                variant="danger"
                size="sm"
                disabled={isPending}
                onClick={() => handleDelete(post.id)}
              >
                Excluir
              </Button>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}
