"use client";

import { useState, useTransition } from "react";
import { requestAccess } from "@/lib/actions";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

export function RequestAccessForm() {
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await requestAccess(formData);
      if ("error" in result && result.error) {
        setError(result.error);
        return;
      }
      setSent(true);
    });
  }

  if (sent) {
    return (
      <Alert variant="success">
        Pedido enviado! A administração vai analisar e você recebe um e-mail quando o acesso for
        liberado.
      </Alert>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <Alert variant="error">{error}</Alert>}
      <Input name="name" label="Seu nome" required maxLength={120} autoComplete="name" />
      <Input name="email" type="email" label="Seu e-mail" required autoComplete="email" inputMode="email" />
      <Input name="organization" label="Organização / missão (opcional)" maxLength={120} />
      <Textarea
        name="message"
        label="Conte um pouco do seu trabalho (opcional)"
        rows={4}
        maxLength={1000}
        placeholder="Onde você atua, com qual povo, há quanto tempo…"
      />
      {/* Campo escondido para barrar robôs */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Site
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <Button type="submit" className="w-full" isLoading={isPending}>
        Enviar pedido
      </Button>
    </form>
  );
}
