const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL)
  : null;

const PUBLIC_STORAGE_PATH = "/storage/v1/object/public/";
const IMAGE_BUCKETS = ["post-images", "missionary-photos"];

/**
 * Só aceita fotos enviadas pelo próprio portal (Storage público do Supabase,
 * nos buckets de imagens). Links de outros sites são recusados: evitam
 * rastreamento de visitantes e erros do otimizador de imagens.
 */
export function isSafeImageUrl(url: string | null | undefined): boolean {
  if (!url || !SUPABASE_URL) return false;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || parsed.host !== SUPABASE_URL.host) return false;
    if (parsed.username || parsed.password || parsed.search || parsed.hash) return false;
    if (!parsed.pathname.startsWith(PUBLIC_STORAGE_PATH)) return false;
    const rest = parsed.pathname.slice(PUBLIC_STORAGE_PATH.length);
    if (rest.includes("..") || rest.includes("%")) return false;
    return IMAGE_BUCKETS.includes(rest.split("/")[0]);
  } catch {
    return false;
  }
}

/** Escapa os curingas do ILIKE (% e _) para comparar e-mails sem surpresas. */
export function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, (c) => "\\" + c);
}

export function sanitizeText(text: string): string {
  return text.trim();
}
