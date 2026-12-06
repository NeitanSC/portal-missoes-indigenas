"use client";

import { PostForm } from "@/components/dashboard/PostForm";
import type { Post, PublicMissionary } from "@/types/database";

interface PostEditFormProps {
  post: Post;
  missionaries: PublicMissionary[];
}

export function PostEditForm({ post, missionaries }: PostEditFormProps) {
  return <PostForm post={post} missionaries={missionaries} />;
}
