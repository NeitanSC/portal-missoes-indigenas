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
  created_at: string;
  updated_at: string;
}

export interface Post {
  id: string;
  author_id: string;
  missionary_id: string | null;
  title: string;
  content: string;
  media_urls: string[];
  created_at: string;
  updated_at: string;
}

export interface PostWithAuthor extends Post {
  profiles: Pick<Profile, "email"> | null;
  missionaries: Pick<Missionary, "name" | "location"> | null;
}

export interface MissionaryWithProfile extends Missionary {
  profiles: Pick<Profile, "email"> | null;
}
