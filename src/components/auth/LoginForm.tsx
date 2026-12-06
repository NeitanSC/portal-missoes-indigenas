"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { emailSchema, otpSchema } from "@/lib/validations/users";
import { safeRedirectPath } from "@/lib/utils/redirect";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

const URL_ERRORS: Record<string, string> = {
  forbidden:
    "Sua conta ainda não tem acesso ao painel. Peça ao administrador para liberar o seu e-mail.",
  auth: "Não foi possível concluir o login. Tente novamente.",
  sem_acesso: "Este e-mail ainda não tem acesso ao portal. Se você é missionário, peça acesso abaixo.",
};

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.5z" />
    </svg>
  );
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = safeRedirectPath(searchParams.get("redirect"));
  const urlError = searchParams.get("error");

  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(urlError ? URL_ERRORS[urlError] ?? null : null);
  const [info, setInfo] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function callbackUrl() {
    const url = new URL("/auth/callback", window.location.origin);
    url.searchParams.set("next", redirect);
    return url.toString();
  }

  function sendCode(targetEmail: string) {
    setError(null);
    setInfo(null);
    startTransition(async () => {
      const supabase = createClient();
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: targetEmail,
        options: {
          // Só entra quem o administrador já cadastrou.
          shouldCreateUser: false,
          // O e-mail padrão do Supabase traz um link; com SMTP próprio e o
          // modelo do README, traz também o código de 6 dígitos.
          emailRedirectTo: callbackUrl(),
        },
      });

      if (otpError) {
        const msg = otpError.message.toLowerCase();
        if (msg.includes("signups not allowed") || msg.includes("not found")) {
          setError("Este e-mail ainda não tem acesso ao portal. Se você é missionário, peça acesso abaixo.");
        } else if (otpError.status === 429 || msg.includes("rate")) {
          setError("Muitas tentativas. Aguarde um minuto e tente de novo.");
        } else {
          setError("Não foi possível enviar o código. Tente novamente.");
        }
        return;
      }

      setEmail(targetEmail);
      setStep("code");
      setInfo(
        `Enviamos um e-mail para ${targetEmail}. Toque no botão "Entrar no portal" ou digite aqui o código que veio nele. Confira também o spam.`
      );
    });
  }

  function handleEmailSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = emailSchema.safeParse(new FormData(e.currentTarget).get("email"));
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "E-mail inválido");
      return;
    }
    sendCode(parsed.data);
  }

  function handleCodeSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const parsed = otpSchema.safeParse(new FormData(e.currentTarget).get("code"));
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Código inválido");
      return;
    }

    startTransition(async () => {
      const supabase = createClient();
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email,
        token: parsed.data,
        type: "email",
      });

      if (verifyError) {
        setError("Código incorreto ou expirado. Confira ou peça um novo.");
        return;
      }

      router.push(redirect);
      router.refresh();
    });
  }

  function handleGoogle() {
    setError(null);
    startTransition(async () => {
      const supabase = createClient();
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: callbackUrl() },
      });
      if (oauthError) setError("Não foi possível entrar com o Google.");
    });
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-stone-900">Entrar</h1>
      <p className="mb-8 mt-2 text-sm text-stone-600">
        Área dos missionários e da administração do portal. Sem senha: enviamos
        um link de acesso para o seu e-mail.
      </p>

      <div className="space-y-4">
        {error && <Alert variant="error">{error}</Alert>}
        {info && !error && <Alert variant="success">{info}</Alert>}

        {step === "email" ? (
          <form onSubmit={handleEmailSubmit} className="space-y-4" noValidate>
            <Input
              name="email"
              label="Seu e-mail"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              defaultValue={email}
              placeholder="voce@exemplo.com"
            />
            <Button type="submit" className="w-full" isLoading={isPending}>
              Receber link de acesso
            </Button>
          </form>
        ) : (
          <form onSubmit={handleCodeSubmit} className="space-y-4" noValidate>
            <Input
              name="code"
              label="Código do e-mail"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              maxLength={10}
              required
              autoFocus
              placeholder="000000"
              className="text-center font-mono text-2xl tracking-[0.4em]"
            />
            <Button type="submit" className="w-full" isLoading={isPending}>
              Entrar
            </Button>
            <div className="flex justify-between text-sm">
              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setInfo(null);
                  setError(null);
                }}
                className="text-stone-500 hover:text-stone-800"
              >
                Trocar e-mail
              </button>
              <button
                type="button"
                onClick={() => sendCode(email)}
                disabled={isPending}
                className="font-medium text-emerald-700 hover:text-emerald-900 disabled:opacity-50"
              >
                Reenviar e-mail
              </button>
            </div>
          </form>
        )}

        {step === "email" && (
          <>
            <div className="flex items-center gap-3 py-2 text-xs uppercase tracking-wider text-stone-400">
              <span className="h-px flex-1 bg-stone-200" />
              ou
              <span className="h-px flex-1 bg-stone-200" />
            </div>
            <Button
              type="button"
              variant="secondary"
              className="w-full border border-stone-300"
              onClick={handleGoogle}
              disabled={isPending}
            >
              <GoogleIcon />
              Entrar com Google
            </Button>
          </>
        )}

        <p className="pt-2 text-center text-sm text-stone-500">
          Ainda não tem acesso?{" "}
          <Link href="/solicitar-acesso" className="font-medium text-emerald-700 hover:text-emerald-900">
            Pedir acesso
          </Link>
        </p>
      </div>
    </div>
  );
}
