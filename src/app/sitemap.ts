import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base: MetadataRoute.Sitemap = [
    { url: site, changeFrequency: "daily", priority: 1 },
    { url: `${site}/solicitar-acesso`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${site}/privacidade`, changeFrequency: "yearly", priority: 0.2 },
  ];

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return base;

  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const { data } = await supabase.from("missionaries").select("id, updated_at");

  return [
    ...base,
    ...(data ?? []).map((m) => ({
      url: `${site}/missionarios/${m.id}`,
      lastModified: m.updated_at as string,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
