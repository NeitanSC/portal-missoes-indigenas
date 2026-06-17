"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createMissionary, uploadImage } from "@/lib/actions";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import type { Profile } from "@/types/database";

interface MissionaryFormProps {
  missionarioProfiles?: Pick<Profile, "id" | "email">[];
}

export function MissionaryForm({ missionarioProfiles = [] }: MissionaryFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [photoUrl, setPhotoUrl] = useState("");
  const [isPending, startTransition] = useTransition();
  const [isUploading, setIsUploading] = useState(false);

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    const result = await uploadImage(formData, "missionary-photos");
    setIsUploading(false);

    if (result.error) {
      setError(result.error);
      return;
    }
    if (result.url) setPhotoUrl(result.url);
  }

function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
  setError(null);
  
  // Salva a referência do formulário sincronamente
  const form = e.currentTarget; 
  const formData = new FormData(form);
  if (photoUrl) formData.set("photo_url", photoUrl);

  startTransition(async () => {
    const result = await createMissionary(formData);
    if (result.error) {
      setError(result.error);
      return;
    }
    router.refresh();
    form.reset(); // Utiliza a referência salva
    setPhotoUrl("");
  });
}

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <Alert variant="error">{error}</Alert>}

      <Input name="name" label="Nome" required maxLength={120} />
      <Input name="location" label="Local de atuação" required maxLength={200} />

      {missionarioProfiles.length > 0 && (
        <div className="space-y-1">
          <label htmlFor="profile_id" className="block text-sm font-medium text-stone-700">
            Vincular conta (opcional)
          </label>
          <select
            id="profile_id"
            name="profile_id"
            className="w-full rounded-lg border border-stone-300 px-3 py-2"
            defaultValue=""
          >
            <option value="">Nenhuma</option>
            {missionarioProfiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.email}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="space-y-1">
        <label htmlFor="photo" className="block text-sm font-medium text-stone-700">
          Foto
        </label>
        <input
          id="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handlePhotoChange}
          disabled={isUploading}
          className="block w-full text-sm"
        />
        {isUploading && <p className="text-sm text-stone-500">Enviando...</p>}
      </div>

      <Button type="submit" isLoading={isPending}>
        Cadastrar missionário
      </Button>
    </form>
  );
}
