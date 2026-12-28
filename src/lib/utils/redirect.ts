/**
 * Aceita só caminhos internos ("/dashboard..."), evitando redirecionamento
 * aberto. Normaliza pelo mesmo parser do navegador, que ignora tabs e quebras
 * de linha (ex.: "/\t/site-externo" viraria "//site-externo").
 */
export function safeRedirectPath(value: string | null | undefined, fallback = "/dashboard") {
  if (!value || !value.startsWith("/")) return fallback;
  try {
    const base = "https://interno.invalid";
    const url = new URL(value, base);
    if (url.origin !== base) return fallback;
    const path = `${url.pathname}${url.search}${url.hash}`;
    if (path.startsWith("//") || path.startsWith("/\\")) return fallback;
    return path;
  } catch {
    return fallback;
  }
}
