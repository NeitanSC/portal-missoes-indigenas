"use client";

import { useState, useTransition } from "react";
import { updateUserRole } from "@/lib/actions";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Card } from "@/components/ui/Card";
import type { Profile } from "@/types/database";

interface UserInviteFormProps {
  users: Profile[];
}

export function UserInviteForm({ users }: UserInviteFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const form = e.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const result = await updateUserRole(formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      setSuccess("Permissão atualizada com sucesso.");
      form.reset();
    });
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Alert variant="error">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}

        <Input
          name="email"
          label="E-mail do usuário"
          type="email"
          required
          placeholder="usuario@exemplo.com"
        />

        <div className="space-y-1">
          <label htmlFor="role" className="block text-sm font-medium text-stone-700">
            Permissão
          </label>
          <select
            id="role"
            name="role"
            required
            className="w-full rounded-lg border border-stone-300 px-3 py-2"
            defaultValue="missionario"
          >
            <option value="missionario">Missionário</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <p className="text-sm text-stone-500">
          O usuário precisa ter criado uma conta antes. Esta ação altera a role no
          perfil (RBAC).
        </p>

        <Button type="submit" isLoading={isPending}>
          Autorizar usuário
        </Button>
      </form>

      <div>
        <h3 className="mb-4 font-semibold text-stone-900">Usuários cadastrados</h3>
        <ul className="space-y-2">
          {users.map((user) => (
            <li key={user.id}>
              <Card className="flex items-center justify-between py-3">
                <span className="text-sm">{user.email}</span>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs capitalize text-emerald-800">
                  {user.role}
                </span>
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
