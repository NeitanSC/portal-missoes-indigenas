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
    setError(null);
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
      form.reset(); 
      setPhotoUrl("");
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <Alert variant="error">{error}</Alert>}

      <Input name="name" label="Nome" required maxLength={120} />
      <Input name="location" label="Local de atuação" required maxLength={200} />

      {/* Novos campos opcionais adicionados com sucesso */}
      <Input name="email" type="email" label="E-mail de contato (Opcional)" maxLength={150} />
      <Input name="phone" type="text" label="Telefone / WhatsApp (Opcional)" maxLength={20} />
      
      <div className="space-y-1">
        <label htmlFor="bio" className="block text-sm font-medium text-stone-700">
          Breve Biografia (Opcional)
        </label>
        <textarea
          id="bio"
          name="bio"
          maxLength={500}
          rows={3}
          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          placeholder="Conte um pouco sobre o trabalho do missionário..."
        />
      </div>

      {missionarioProfiles.length > 0 && (
        <div className="space-y-1">
          <label htmlFor="profile_id" className="block text-sm font-medium text-stone-700">
            Vincular conta (opcional)
          </label>
          <select
            id="profile_id"
            name="profile_id"
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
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
          className="block w-full text-sm text-stone-500 file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
        />
        {isUploading && <p className="text-sm text-stone-500">Enviando imagem...</p>}
      </div>

      <Button type="submit" isLoading={isPending} className="bg-emerald-600 hover:bg-emerald-700 text-white w-full">
        Cadastrar missionário
      </Button>
    </form>
  );
}