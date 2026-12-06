export type UserRole = "admin" | "missionario" | "visitante";

export interface Profile {
  id: string;
  email: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Missionary {
  id: string;
  profile_id: string | null;
  name: string;
  location: string;
  photo_url: string | null;
  email?: string | null;
  phone?: string | null;
  bio?: string | null;
  organization?: string | null;
  support_url?: string | null;
  pix_key?: string | null;
  people_group?: string | null;
  created_at: string;
  updated_at: string;
}

/** Colunas que o público pode ler (e-mail e telefone ficam de fora). */
export const PUBLIC_MISSIONARY_COLUMNS =
  "id, profile_id, name, location, photo_url, bio, organization, support_url, pix_key, people_group, created_at, updated_at";

export type PublicMissionary = Omit<Missionary, "email" | "phone">;

export type PostKind = "atualizacao" | "oracao";

export const POST_KIND_LABEL: Record<PostKind, string> = {
  atualizacao: "Atualização",
  oracao: "Pedido de oração",
};

export interface AccessRequest {
  id: string;
  name: string;
  email: string;
  organization: string | null;
  message: string | null;
  status: "pendente" | "aprovado" | "recusado";
  created_at: string;
  reviewed_at: string | null;
}

export interface Post {
  id: string;
  author_id: string;
  missionary_id: string | null;
  title: string;
  content: string;
  media_urls: string[];
  kind: PostKind;
  created_at: string;
  updated_at: string;
}

export interface PostWithAuthor extends Post {
  profiles: Pick<Profile, "email"> | null;
  missionaries: Pick<Missionary, "id" | "name" | "location"> | null;
}

export interface MissionaryWithProfile extends Missionary {
  profiles: Pick<Profile, "email"> | null;
}
