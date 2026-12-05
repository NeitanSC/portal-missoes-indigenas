"use client";

import { PostForm } from "@/components/dashboard/PostForm";
import type { Missionary, Post } from "@/types/database";

interface PostEditFormProps {
  post: Post;
  missionaries: Missionary[];
}

export function PostEditForm({ post, missionaries }: PostEditFormProps) {
  return <PostForm post={post} missionaries={missionaries} />;
}
