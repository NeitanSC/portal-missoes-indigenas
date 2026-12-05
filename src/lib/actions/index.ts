"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { canManageMissionaries, canManagePosts, canManageUsers } from "@/lib/auth/rbac";
import { postSchema, postUpdateSchema } from "@/lib/validations/posts";
import {
  missionarySchema,
  missionaryUpdateSchema,
} from "@/lib/validations/missionaries";
import { inviteUserSchema } from "@/lib/validations/users";
import { isSafeImageUrl } from "@/lib/utils/sanitize";
import type { Profile } from "@/types/database";

async function getAuthenticatedProfile(): Promise<
  { profile: Profile } | { error: string }
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Não autenticado" };
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error || !profile) {
    return { error: "Perfil não encontrado" };
  }

  return { profile: profile as Profile };
}

export async function createPost(formData: FormData) {
  const auth = await getAuthenticatedProfile();
  if ("error" in auth) return { error: auth.error };
  if (!canManagePosts(auth.profile.role)) {
    return { error: "Sem permissão para criar postagens" };
  }

  const parsed = postSchema.safeParse({
    title: formData.get("title"),
    content: formData.get("content"),
    media_urls: formData.getAll("media_urls").filter((v) => typeof v === "string" && v),
    missionary_id: formData.get("missionary_id") || null,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const mediaUrls = parsed.data.media_urls;
  if (mediaUrls.some((url) => !isSafeImageUrl(url))) {
    return { error: "URL de imagem não permitida" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("posts").insert({
    title: parsed.data.title,
    content: parsed.data.content,
    media_urls: mediaUrls,
    missionary_id: parsed.data.missionary_id || null,
    author_id: auth.profile.id,
  });

  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updatePost(formData: FormData) {
  const auth = await getAuthenticatedProfile();
  if ("error" in auth) return { error: auth.error };
  if (!canManagePosts(auth.profile.role)) {
    return { error: "Sem permissão" };
  }

  const parsed = postUpdateSchema.safeParse({
    id: formData.get("id"),
    title: formData.get("title"),
    content: formData.get("content"),
    media_urls: formData.getAll("media_urls").filter((v) => typeof v === "string" && v),
    missionary_id: formData.get("missionary_id") || null,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const mediaUrls = parsed.data.media_urls;
  if (mediaUrls.some((url) => !isSafeImageUrl(url))) {
    return { error: "URL de imagem não permitida" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("posts")
    .update({
      title: parsed.data.title,
      content: parsed.data.content,
      media_urls: mediaUrls,
      missionary_id: parsed.data.missionary_id || null,
    })
    .eq("id", parsed.data.id);

  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deletePost(postId: string) {
  const auth = await getAuthenticatedProfile();
  if ("error" in auth) return { error: auth.error };
  if (!canManagePosts(auth.profile.role)) {
    return { error: "Sem permissão" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("posts").delete().eq("id", postId);

  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function createMissionary(formData: FormData) {
  const auth = await getAuthenticatedProfile();
  if ("error" in auth) return { error: auth.error };
  if (!canManageMissionaries(auth.profile.role)) {
    return { error: "Apenas administradores podem cadastrar missionários" };
  }

  const parsed = missionarySchema.safeParse({
    name: formData.get("name"),
    location: formData.get("location"),
    photo_url: formData.get("photo_url") || null,
    profile_id: formData.get("profile_id") || null,
    email: formData.get("email") || null,
    phone: formData.get("phone") || null,
    bio: formData.get("bio") || null,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const photoUrl = parsed.data.photo_url || null;
  if (photoUrl && !isSafeImageUrl(photoUrl)) {
    return { error: "URL de foto não permitida" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("missionaries").insert({
    name: parsed.data.name,
    location: parsed.data.location,
    photo_url: photoUrl,
    profile_id: parsed.data.profile_id || null,
    email: parsed.data.email || null,
    phone: parsed.data.phone || null,
    bio: parsed.data.bio || null,
  });

  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath("/dashboard/admin/missionaries");
  return { success: true };
}

export async function updateMissionary(formData: FormData) {
  const auth = await getAuthenticatedProfile();
  if ("error" in auth) return { error: auth.error };
  if (!canManageMissionaries(auth.profile.role)) {
    return { error: "Sem permissão" };
  }

  const parsed = missionaryUpdateSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    location: formData.get("location"),
    photo_url: formData.get("photo_url") || null,
    profile_id: formData.get("profile_id") || null,
    email: formData.get("email") || null,
    phone: formData.get("phone") || null,
    bio: formData.get("bio") || null,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const photoUrl = parsed.data.photo_url || null;
  if (photoUrl && !isSafeImageUrl(photoUrl)) {
    return { error: "URL de foto não permitida" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("missionaries")
    .update({
      name: parsed.data.name,
      location: parsed.data.location,
      photo_url: photoUrl,
      profile_id: parsed.data.profile_id || null,
      email: parsed.data.email || null,
      phone: parsed.data.phone || null,
      bio: parsed.data.bio || null,
    })
    .eq("id", parsed.data.id);

  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath("/dashboard/admin/missionaries");
  return { success: true };
}

export async function deleteMissionary(id: string) {
  const auth = await getAuthenticatedProfile();
  if ("error" in auth) return { error: auth.error };
  if (!canManageMissionaries(auth.profile.role)) {
    return { error: "Sem permissão" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("missionaries").delete().eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath("/dashboard/admin/missionaries");
  return { success: true };
}

/**
 * Convida/autoriza um usuário: se o e-mail ainda não tem conta, cria a conta
 * (já confirmada) para que a pessoa entre com o código por e-mail ou Google.
 */
export async function updateUserRole(formData: FormData) {
  const auth = await getAuthenticatedProfile();
  if ("error" in auth) return { error: auth.error };
  if (!canManageUsers(auth.profile.role)) {
    return { error: "Apenas administradores podem alterar permissões" };
  }

  const parsed = inviteUserSchema.safeParse({
    email: formData.get("email"),
    role: formData.get("role"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const { email, role } = parsed.data;
  if (email === auth.profile.email.toLowerCase() && role !== "admin") {
    return { error: "Você não pode remover o seu próprio acesso de administrador." };
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch {
    return { error: "Servidor sem SUPABASE_SERVICE_ROLE_KEY configurada." };
  }

  const { data: existing } = await admin
    .from("profiles")
    .select("id")
    .ilike("email", email)
    .maybeSingle();

  let userId = existing?.id as string | undefined;
  let created = false;

  if (!userId) {
    if (role === "visitante") {
      return { error: "Este e-mail não tem conta para remover o acesso." };
    }
    const { data: newUser, error: createError } = await admin.auth.admin.createUser({
      email,
      email_confirm: true,
    });
    if (createError || !newUser.user) {
      return { error: createError?.message ?? "Não foi possível criar a conta." };
    }
    userId = newUser.user.id;
    created = true;
  }

  const { error } = await admin
    .from("profiles")
    .upsert({ id: userId, email, role }, { onConflict: "id" });

  if (error) return { error: error.message };

  revalidatePath("/dashboard/admin/users");
  revalidatePath("/dashboard/admin/missionaries");
  return { success: true, created };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/");
  const { redirect } = await import("next/navigation");
  redirect("/login");
}

export async function uploadImage(
  formData: FormData,
  bucket: "post-images" | "missionary-photos"
): Promise<{ url?: string; error?: string }> {
  const auth = await getAuthenticatedProfile();
  if ("error" in auth) return { error: auth.error };

  if (bucket === "post-images" && !canManagePosts(auth.profile.role)) {
    return { error: "Sem permissão para upload" };
  }
  if (bucket === "missionary-photos" && !canManageMissionaries(auth.profile.role)) {
    return { error: "Sem permissão para upload" };
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Arquivo inválido" };
  }

  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  if (!allowedTypes.includes(file.type)) {
    return { error: "Tipo de arquivo não permitido" };
  }

  if (file.size > 5 * 1024 * 1024) {
    return { error: "Arquivo deve ter no máximo 5MB" };
  }

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
  const safeExt = ["jpg", "jpeg", "png", "webp", "gif"].includes(ext) ? ext : "jpg";
  const path =
    bucket === "post-images"
      ? `${auth.profile.id}/${crypto.randomUUID()}.${safeExt}`
      : `${crypto.randomUUID()}.${safeExt}`;

  const supabase = await createClient();
  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(path, file, { upsert: false, contentType: file.type });

  if (uploadError) return { error: uploadError.message };

  const {
    data: { publicUrl },
  } = supabase.storage.from(bucket).getPublicUrl(path);

  return { url: publicUrl };
}
