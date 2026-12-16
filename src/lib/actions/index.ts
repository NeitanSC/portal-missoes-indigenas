"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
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
import { escapeLike, isSafeImageUrl } from "@/lib/utils/sanitize";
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

const idSchema = z.string().uuid();

/**
 * Missionário (não admin) só publica em nome do perfil de missionário ligado
 * à própria conta. O banco confere de novo pelas regras de acesso.
 */
async function checkPostAs(profile: Profile, missionaryId: string | null | undefined) {
  if (profile.role === "admin") return null;
  if (!missionaryId) {
    return "Sua conta ainda não está ligada a um perfil de missionário. Peça à administração para fazer o vínculo.";
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from("missionaries")
    .select("id")
    .eq("id", missionaryId)
    .eq("profile_id", profile.id)
    .maybeSingle();
  return data ? null : "Você só pode publicar em nome do seu próprio perfil de missionário.";
}

/** Confere o tipo real do arquivo pelos primeiros bytes (não confia no nome). */
function detectImageType(bytes: Uint8Array): string | null {
  const b = (i: number) => bytes[i];
  if (b(0) === 0xff && b(1) === 0xd8 && b(2) === 0xff) return "image/jpeg";
  if (b(0) === 0x89 && b(1) === 0x50 && b(2) === 0x4e && b(3) === 0x47) return "image/png";
  if (b(0) === 0x47 && b(1) === 0x49 && b(2) === 0x46 && b(3) === 0x38) return "image/gif";
  if (
    b(0) === 0x52 && b(1) === 0x49 && b(2) === 0x46 && b(3) === 0x46 &&
    b(8) === 0x57 && b(9) === 0x45 && b(10) === 0x42 && b(11) === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

const IMAGE_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/webp": "webp",
};

const BUCKET_TYPES: Record<string, string[]> = {
  "post-images": ["image/jpeg", "image/png", "image/webp", "image/gif"],
  "missionary-photos": ["image/jpeg", "image/png", "image/webp"],
};

function hashKey(value: string) {
  return createHash("sha256").update(value).digest("hex").slice(0, 32);
}

async function clientIp() {
  const h = await headers();
  return (
    h.get("x-real-ip") ??
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "desconhecido"
  );
}

/**
 * Registra uma tentativa e diz se ainda está dentro do limite. Usa a função
 * rate_limit_hit do banco (só a chave de serviço pode chamar). Se a função
 * não existir, devolve null para quem chamou decidir.
 */
async function rateLimitHit(
  admin: ReturnType<typeof createAdminClient>,
  key: string,
  limit: number,
  windowSeconds: number
): Promise<boolean | null> {
  const { data, error } = await admin.rpc("rate_limit_hit", {
    p_key: key,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });
  if (error) {
    console.error("[rate-limit] falha:", error.message);
    return null;
  }
  return data === true;
}

/**
 * Limite por conta para ações do painel (envio de fotos, postagens). Protege o
 * espaço do Storage se uma conta for usada de forma indevida. Se o servidor
 * estiver sem a chave de serviço ou sem a função do banco, não bloqueia.
 */
async function withinUserLimit(action: string, userId: string, limit: number, windowSeconds: number) {
  let admin;
  try {
    admin = createAdminClient();
  } catch {
    return true;
  }
  const allowed = await rateLimitHit(admin, `${action}:user:${hashKey(userId)}`, limit, windowSeconds);
  return allowed !== false;
}

/**
 * Detalhes técnicos do banco ficam só no log do servidor; quem usa o painel
 * recebe uma mensagem simples, sem nomes de tabelas ou regras internas.
 */
function friendlyError(context: string, message: string, fallback = "Não foi possível salvar. Tente de novo em instantes.") {
  console.error(`[${context}]`, message);
  if (message.includes("row-level security") || message.includes("permission denied")) {
    return "Você não tem permissão para fazer isso.";
  }
  if (message.includes("duplicate key")) return "Já existe um registro com esses dados.";
  return fallback;
}

function postError(message: string) {
  console.error("[postagem]", message);
  return message.includes("row-level security")
    ? "Você só pode publicar em nome do seu próprio perfil de missionário."
    : "Não foi possível salvar a postagem. Tente de novo em instantes.";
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

  const postAsError = await checkPostAs(auth.profile, parsed.data.missionary_id);
  if (postAsError) return { error: postAsError };

  if (!(await withinUserLimit("postagem", auth.profile.id, 30, 60 * 60))) {
    return { error: "Muitas postagens em pouco tempo. Aguarde um pouco e tente de novo." };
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

  const postAsError = await checkPostAs(auth.profile, parsed.data.missionary_id);
  if (postAsError) return { error: postAsError };

  const supabase = await createClient();
  const { data: updated, error } = await supabase
    .from("posts")
    .update({
      title: parsed.data.title,
      content: parsed.data.content,
      media_urls: mediaUrls,
      missionary_id: parsed.data.missionary_id || null,
      kind: parsed.data.kind,
    })
    .eq("id", parsed.data.id)
    .select("id");

  if (error) return { error: postError(error.message) };
  if (!updated?.length) return { error: "Postagem não encontrada ou sem permissão para editar." };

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
  if (!idSchema.safeParse(postId).success) return { error: "Postagem inválida" };

  const supabase = await createClient();
  const { error } = await supabase.from("posts").delete().eq("id", postId);

  if (error) return { error: friendlyError("deletePost", error.message) };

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

  if (error) return { error: friendlyError("createMissionary", error.message) };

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

  if (error) return { error: friendlyError("updateMissionary", error.message) };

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
  if (!idSchema.safeParse(id).success) return { error: "Missionário inválido" };

  const supabase = await createClient();
  const { error } = await supabase.from("missionaries").delete().eq("id", id);

  if (error) return { error: friendlyError("deleteMissionary", error.message) };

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
      .ilike("email", escapeLike(email))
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
    .ilike("email", escapeLike(email))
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
      return { error: friendlyError("grantAccess", createError?.message ?? "sem usuário", "Não foi possível criar a conta.") };
    }
    userId = newUser.user.id;
    created = true;
  }

  const { error } = await admin
    .from("profiles")
    .upsert({ id: userId, email, role }, { onConflict: "id" });

  if (error) return { error: friendlyError("updateUserRole", error.message) };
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

  // O nome do bucket vem do navegador: confere aqui no servidor.
  const allowedTypes = BUCKET_TYPES[bucket as string];
  if (!allowedTypes) return { error: "Destino inválido" };
  if (!canManagePosts(auth.profile.role)) {
    return { error: "Sem permissão para upload" };
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Arquivo inválido" };
  }

  if (file.size > 5 * 1024 * 1024) {
    return { error: "Arquivo deve ter no máximo 5MB" };
  }

  if (!(await withinUserLimit("upload", auth.profile.id, 60, 60 * 60))) {
    return { error: "Muitos envios em pouco tempo. Aguarde um pouco e tente de novo." };
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const realType = detectImageType(bytes);
  if (!realType || !allowedTypes.includes(realType)) {
    return { error: "Tipo de arquivo não permitido (use JPG, PNG ou WebP)" };
  }

  const safeExt = IMAGE_EXT[realType];
  const path =
    bucket === "post-images"
      ? `${auth.profile.id}/${crypto.randomUUID()}.${safeExt}`
      : canManageMissionaries(auth.profile.role)
        ? `${crypto.randomUUID()}.${safeExt}`
        : `${auth.profile.id}/${crypto.randomUUID()}.${safeExt}`;

  const supabase = await createClient();
  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(path, bytes, { upsert: false, contentType: realType });

  if (uploadError) return { error: friendlyError("uploadImage", uploadError.message, "Não foi possível enviar a foto. Tente de novo.") };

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

  if (error) return { error: friendlyError("updateOwnMissionary", error.message) };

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

  // Freio contra abuso: por aparelho/rede, por e-mail e no site todo.
  const tooMany = { error: "Muitos pedidos agora. Tente de novo daqui a pouco." };
  const ip = await clientIp();
  const checks = await Promise.all([
    rateLimitHit(admin, `acesso:ip:${hashKey(ip)}`, 5, 60 * 60),
    rateLimitHit(admin, `acesso:email:${hashKey(parsed.data.email)}`, 3, 24 * 60 * 60),
    rateLimitHit(admin, "acesso:global", 40, 60 * 60),
  ]);
  if (checks.includes(false)) return tooMany;
  if (checks.includes(null)) {
    // Sem a função do banco: mantém o limite antigo do site todo.
    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count } = await admin
      .from("access_requests")
      .select("id", { count: "exact", head: true })
      .gte("created_at", since);
    if ((count ?? 0) >= 20) return tooMany;
  }

  // Quem já tem acesso não precisa pedir.
  const { data: existing } = await admin
    .from("profiles")
    .select("role")
    .ilike("email", escapeLike(parsed.data.email))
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
  if (!idSchema.safeParse(id).success) return { error: "Pedido inválido" };
  if (decision !== "aprovar" && decision !== "recusar") return { error: "Decisão inválida" };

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
