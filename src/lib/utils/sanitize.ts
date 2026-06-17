const ALLOWED_IMAGE_PROTOCOLS = ["https:", "http:"];
const SUPABASE_HOST = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).host
  : null;

export function isSafeImageUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    if (!ALLOWED_IMAGE_PROTOCOLS.includes(parsed.protocol)) return false;
    if (SUPABASE_HOST && parsed.host === SUPABASE_HOST) return true;
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function sanitizeText(text: string): string {
  return text.trim();
}
