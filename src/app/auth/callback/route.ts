import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { safeRedirectPath } from "@/lib/utils/redirect";

const OTP_TYPES: EmailOtpType[] = ["email", "magiclink", "signup", "invite", "recovery", "email_change"];

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = safeRedirectPath(searchParams.get("next"));

  // Erro devolvido pelo Supabase (ex.: conta Google de quem não foi liberado).
  const providerError = `${searchParams.get("error") ?? ""} ${searchParams.get("error_description") ?? ""}`.toLowerCase();
  if (providerError.trim()) {
    const reason = providerError.includes("signup") || providerError.includes("not allowed") ? "sem_acesso" : "auth";
    return NextResponse.redirect(`${origin}/login?error=${reason}`);
  }

  const supabase = await createClient();

  // Link do e-mail (modelo do README): funciona mesmo se aberto em outro
  // navegador ou aparelho, porque não depende de cookie guardado no pedido.
  if (tokenHash && type && OTP_TYPES.includes(type)) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  } else if (code) {
    // Google (OAuth) e o link padrão do Supabase (PKCE).
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }

  return NextResponse.redirect(`${origin}/login?error=auth`);
}
