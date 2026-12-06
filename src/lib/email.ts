import "server-only";

/**
 * Envio de e-mails transacionais pela API da Brevo.
 * Precisa de BREVO_API_KEY e EMAIL_FROM (remetente verificado na Brevo).
 * Sem essas variáveis o envio é ignorado em silêncio, sem quebrar o site.
 */
export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string[];
  subject: string;
  html: string;
}): Promise<boolean> {
  const apiKey = process.env.BREVO_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from || to.length === 0) {
    console.warn("[email] envio ignorado:", { temChave: Boolean(apiKey), temRemetente: Boolean(from), destinatarios: to.length });
    return false;
  }

  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        sender: { email: from, name: "Missões Indígenas" },
        to: to.map((email) => ({ email })),
        subject,
        htmlContent: html,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("[email] Brevo recusou:", res.status, await res.text().catch(() => ""));
    return res.ok;
  } catch (err) {
    console.error("[email] falha ao enviar:", err);
    return false;
  }
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
