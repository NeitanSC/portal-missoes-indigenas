"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { canManageMissionaries, canManagePosts, canManageUsers } from "@/lib/auth/rbac";
import { postSchema, postUpdateSchema } from "@/lib/validations/posts";
import {
  missionarySchema,
  missionarySelfSchema,
  missionaryUpdateSchema,
} from "@/lib/validations/missionaries";
import { accessRequestSchema, inviteUserSchema } from "@/lib/validations/users";
import { escapeHtml, sendEmail } from "@/lib/email";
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

function postError(message: string) {
  return message.includes("row-level security")
    ? "Você só pode publicar em nome do seu próprio perfil de missionário."
    : message;
}

function supportData(data: {
  organization?: string | null;
  people_group?: string | null;
  pix_key?: string | null;
  support_url?: string | null;
}) {
  return {
    organization: data.organization || null,
    people_group: data.people_group || null,
    pix_key: data.pix_key || null,
    support_url: data.support_url || null,
  };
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
    kind: formData.get("kind") || "atualizacao",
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
    kind: parsed.data.kind,
    author_id: auth.profile.id,
  });

  if (error) return { error: postError(error.message) };

  revalidatePath("/");
  revalidatePath("/missionarios/[id]", "page");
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
    kind: formData.get("kind") || "atualizacao",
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
      kind: parsed.data.kind,
    })
    .eq("id", parsed.data.id);

  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath("/missionarios/[id]", "page");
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
    organization: formData.get("organization") || null,
    people_group: formData.get("people_group") || null,
    pix_key: formData.get("pix_key") || null,
    support_url: formData.get("support_url") || null,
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
    ...supportData(parsed.data),
  });

  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath("/dashboard/admin/missionaries");
  revalidatePath("/missionarios/[id]", "page");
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
    organization: formData.get("organization") || null,
    people_group: formData.get("people_group") || null,
    pix_key: formData.get("pix_key") || null,
    support_url: formData.get("support_url") || null,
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
      ...supportData(parsed.data),
    })
    .eq("id", parsed.data.id);

  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath("/dashboard/admin/missionaries");
  revalidatePath("/missionarios/[id]", "page");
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
  revalidatePath("/missionarios/[id]", "page");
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

  const result = await grantAccess(email, role);
  if ("error" in result) return result;

  // Se havia um pedido pendente desse e-mail, ele fica resolvido.
  if (role !== "visitante") {
    await createAdminClient()
      .from("access_requests")
      .update({ status: "aprovado", reviewed_at: new Date().toISOString(), reviewed_by: auth.profile.id })
      .ilike("email", email)
      .eq("status", "pendente");
  }

  revalidatePath("/dashboard/admin/users");
  revalidatePath("/dashboard/admin/missionaries");
  return { success: true, created: result.created };
}

/** Cria a conta (se preciso) e define o papel. Só chamar depois de checar que é admin. */
async function grantAccess(
  email: string,
  role: "admin" | "missionario" | "visitante"
): Promise<{ created: boolean } | { error: string }> {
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
  return { created };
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
  if (bucket === "missionary-photos" && !canManagePosts(auth.profile.role)) {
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
      : canManageMissionaries(auth.profile.role)
        ? `${crypto.randomUUID()}.${safeExt}`
        : `${auth.profile.id}/${crypto.randomUUID()}.${safeExt}`;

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

/** O missionário edita o próprio perfil público (o vínculo de conta não muda). */
export async function updateOwnMissionary(formData: FormData) {
  const auth = await getAuthenticatedProfile();
  if ("error" in auth) return { error: auth.error };
  if (auth.profile.role !== "missionario") return { error: "Sem permissão" };

  const parsed = missionarySelfSchema.safeParse({
    name: formData.get("name"),
    location: formData.get("location"),
    photo_url: formData.get("photo_url") || null,
    email: formData.get("email") || null,
    phone: formData.get("phone") || null,
    bio: formData.get("bio") || null,
    organization: formData.get("organization") || null,
    people_group: formData.get("people_group") || null,
    pix_key: formData.get("pix_key") || null,
    support_url: formData.get("support_url") || null,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const photoUrl = parsed.data.photo_url || null;
  if (photoUrl && !isSafeImageUrl(photoUrl)) return { error: "URL de foto não permitida" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("missionaries")
    .update({
      name: parsed.data.name,
      location: parsed.data.location,
      photo_url: photoUrl,
      email: parsed.data.email || null,
      phone: parsed.data.phone || null,
      bio: parsed.data.bio || null,
      ...supportData(parsed.data),
    })
    .eq("profile_id", auth.profile.id);

  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath("/missionarios/[id]", "page");
  revalidatePath("/dashboard/perfil");
  return { success: true };
}

/** Pedido de acesso feito pelo site por quem ainda não foi liberado. */
export async function requestAccess(formData: FormData) {
  // Campo escondido: robôs preenchem, pessoas não.
  if (formData.get("website")) return { success: true };

  const parsed = accessRequestSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    organization: formData.get("organization") ?? "",
    message: formData.get("message") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch {
    return { error: "Não foi possível enviar agora. Tente mais tarde." };
  }

  // Freio contra abuso: no máximo 20 pedidos por hora no site todo.
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count } = await admin
    .from("access_requests")
    .select("id", { count: "exact", head: true })
    .gte("created_at", since);
  if ((count ?? 0) >= 20) {
    return { error: "Muitos pedidos agora. Tente de novo daqui a pouco." };
  }

  // Quem já tem acesso não precisa pedir.
  const { data: existing } = await admin
    .from("profiles")
    .select("role")
    .ilike("email", parsed.data.email)
    .maybeSingle();
  if (existing && existing.role !== "visitante") {
    return { error: "Este e-mail já tem acesso. É só entrar pela página de login." };
  }

  const { error } = await admin.from("access_requests").insert({
    name: parsed.data.name,
    email: parsed.data.email,
    organization: parsed.data.organization || null,
    message: parsed.data.message || null,
  });
  if (error) {
    if (error.code === "23505") {
      return { error: "Já existe um pedido com este e-mail aguardando aprovação." };
    }
    return { error: "Não foi possível enviar agora. Tente mais tarde." };
  }

  // Avisa os administradores por e-mail.
  const { data: admins } = await admin.from("profiles").select("email").eq("role", "admin");
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const d = parsed.data;
  await sendEmail({
    to: (admins ?? []).map((a) => a.email as string),
    subject: `Novo pedido de acesso: ${d.name}`,
    html: `<h2>Novo pedido de acesso ao portal</h2>
<p><strong>Nome:</strong> ${escapeHtml(d.name)}<br>
<strong>E-mail:</strong> ${escapeHtml(d.email)}<br>
<strong>Organização:</strong> ${escapeHtml(d.organization || "—")}</p>
${d.message ? `<p><strong>Mensagem:</strong><br>${escapeHtml(d.message).replace(/\n/g, "<br>")}</p>` : ""}
<p><a href="${site}/dashboard/admin/users">Abrir o painel para aprovar ou recusar</a></p>`,
  });

  revalidatePath("/dashboard/admin/users");
  revalidatePath("/dashboard");
  return { success: true };
}

/** Admin aprova (como missionário) ou recusa um pedido de acesso. */
export async function reviewAccessRequest(id: string, decision: "aprovar" | "recusar") {
  const auth = await getAuthenticatedProfile();
  if ("error" in auth) return { error: auth.error };
  if (!canManageUsers(auth.profile.role)) return { error: "Sem permissão" };

  const admin = createAdminClient();
  const { data: req } = await admin
    .from("access_requests")
    .select("id, email, name, status")
    .eq("id", id)
    .maybeSingle();
  if (!req || req.status !== "pendente") return { error: "Pedido não encontrado ou já resolvido." };

  if (decision === "aprovar") {
    const result = await grantAccess(String(req.email).toLowerCase(), "missionario");
    if ("error" in result) return result;

    const site = process.env.NEXT_PUBLIC_SITE_URL ?? "";
    await sendEmail({
      to: [req.email as string],
      subject: "Seu acesso ao Portal de Missões Indígenas foi liberado",
      html: `<p>Olá, ${escapeHtml(String(req.name))}!</p>
<p>Seu acesso ao Portal de Missões Indígenas foi liberado. Para entrar, abra
<a href="${site}/login">${site.replace(/^https?:\/\//, "")}/login</a> e use o seu e-mail ou a sua conta Google.</p>`,
    });
  }

  await admin
    .from("access_requests")
    .update({
      status: decision === "aprovar" ? "aprovado" : "recusado",
      reviewed_at: new Date().toISOString(),
      reviewed_by: auth.profile.id,
    })
    .eq("id", id);

  revalidatePath("/dashboard/admin/users");
  revalidatePath("/dashboard");
  return { success: true };
}
