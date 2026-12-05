"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { loginSchema } from "@/lib/validations/users";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/dashboard";
  const urlError = searchParams.get("error");
  const [error, setError] = useState<string | null>(
    urlError === "forbidden"
      ? "Sua conta ainda não tem acesso. Peça ao administrador para liberar."
      : urlError === "auth"
        ? "Não foi possível concluir o login. Tente novamente."
        : null
  );
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const formData = new FormData(e.currentTarget);
    const parsed = loginSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Dados inválidos");
      return;
    }

    startTransition(async () => {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword(parsed.data);

      if (authError) {
        setError("E-mail ou senha incorretos.");
        return;
      }

      router.push(redirect);
      router.refresh();
    });
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-stone-900">Entrar</h1>
      <p className="mb-8 mt-2 text-sm text-stone-600">
        Área dos missionários e da administração do portal.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Alert variant="error">{error}</Alert>}
        <Input name="email" label="E-mail" type="email" required autoComplete="email" />
        <Input
          name="password"
          label="Senha"
          type="password"
          required
          autoComplete="current-password"
        />
        <Button type="submit" className="w-full" isLoading={isPending}>
          Entrar
        </Button>
      </form>
    </div>
  );
}
