"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateUserRole } from "@/lib/actions";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils/cn";
import type { Profile, UserRole } from "@/types/database";

interface UserInviteFormProps {
  users: Profile[];
}

const ROLE_LABEL: Record<UserRole, string> = {
  admin: "Administrador",
  missionario: "Missionário",
  visitante: "Sem acesso",
};

const ROLE_STYLE: Record<UserRole, string> = {
  admin: "bg-amber-50 text-amber-800",
  missionario: "bg-emerald-50 text-emerald-800",
  visitante: "bg-stone-100 text-stone-600",
};

export function UserInviteForm({ users }: UserInviteFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function submit(formData: FormData, onDone?: () => void) {
    setError(null);
    setSuccess(null);
    startTransition(async () => {
      const result = await updateUserRole(formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      const email = String(formData.get("email"));
      setSuccess(
        "created" in result && result.created
          ? `Acesso liberado para ${email}. Avise a pessoa: ela entra em /login com o e-mail (código) ou com o Google.`
          : `Permissão de ${email} atualizada.`
      );
      onDone?.();
      router.refresh();
    });
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    submit(new FormData(form), () => form.reset());
  }

  function changeRole(user: Profile, role: UserRole) {
    if (role === "visitante" && !confirm(`Remover o acesso de ${user.email}?`)) return;
    const fd = new FormData();
    fd.set("email", user.email);
    fd.set("role", role);
    submit(fd);
  }

  return (
    <div className="space-y-10">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Alert variant="error">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}

        <Input
          name="email"
          label="E-mail da pessoa"
          type="email"
          required
          placeholder="missionario@exemplo.com"
        />

        <Select name="role" label="Permissão" required defaultValue="missionario">
          <option value="missionario">Missionário (publica atualizações)</option>
          <option value="admin">Administrador (gerencia tudo)</option>
        </Select>

        <p className="text-sm text-stone-500">
          Se a pessoa ainda não tem conta, ela é criada na hora. Não precisa de
          senha: ela entra com um código enviado ao e-mail ou com o Google.
        </p>

        <Button type="submit" isLoading={isPending} className="w-full sm:w-auto">
          Liberar acesso
        </Button>
      </form>

      <div>
        <h3 className="mb-4 font-semibold text-stone-900">Pessoas cadastradas</h3>
        {users.length === 0 ? (
          <p className="text-sm text-stone-500">Ninguém cadastrado ainda.</p>
        ) : (
          <ul className="space-y-2">
            {users.map((user) => (
              <li key={user.id}>
                <Card className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <span className="min-w-0 truncate text-sm">{user.email}</span>
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-medium",
                        ROLE_STYLE[user.role]
                      )}
                    >
                      {ROLE_LABEL[user.role]}
                    </span>
                    {user.role !== "visitante" ? (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => changeRole(user, "visitante")}
                        className="text-xs text-stone-500 hover:text-red-700 disabled:opacity-50"
                      >
                        Remover acesso
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => changeRole(user, "missionario")}
                        className="text-xs font-medium text-emerald-700 hover:text-emerald-900 disabled:opacity-50"
                      >
                        Liberar como missionário
                      </button>
                    )}
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
