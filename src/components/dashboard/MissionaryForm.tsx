"use client";

import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createMissionary, updateMissionary, updateOwnMissionary, uploadImage } from "@/lib/actions";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import type { Missionary, Profile } from "@/types/database";

interface MissionaryFormProps {
  missionarioProfiles?: Pick<Profile, "id" | "email">[];
  /** Quando informado, o formulário edita este missionário. */
  missionary?: Missionary;
  onDone?: () => void;
  /** "self": o próprio missionário editando o seu perfil. */
  mode?: "admin" | "self";
}

export function MissionaryForm({ missionarioProfiles = [], missionary, onDone, mode = "admin" }: MissionaryFormProps) {
  const router = useRouter();
  const uid = useId();
  const [error, setError] = useState<string | null>(null);
  const [photoUrl, setPhotoUrl] = useState(missionary?.photo_url ?? "");
  const [isPending, startTransition] = useTransition();
  const [isUploading, setIsUploading] = useState(false);
  const [saved, setSaved] = useState(false);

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
    setSaved(false);

    const form = e.currentTarget; 
    const formData = new FormData(form);
    if (photoUrl) formData.set("photo_url", photoUrl);
    if (missionary) formData.set("id", missionary.id);

    startTransition(async () => {
      const result =
        mode === "self"
          ? await updateOwnMissionary(formData)
          : missionary
            ? await updateMissionary(formData)
            : await createMissionary(formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      router.refresh();
      if (mode === "self") {
        setSaved(true);
        return;
      }
      if (missionary) {
        onDone?.();
        return;
      }
      form.reset();
      setPhotoUrl("");
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <Alert variant="error">{error}</Alert>}
      {saved && <Alert variant="success">Perfil atualizado. Já aparece no site.</Alert>}

      <Input id={`${uid}-name`} name="name" label="Nome" required maxLength={120} defaultValue={missionary?.name} />
      <Input id={`${uid}-location`} name="location" label="Local de atuação" required maxLength={200} defaultValue={missionary?.location} />

      <Input id={`${uid}-people`} name="people_group" label="Povo atendido (opcional)" maxLength={120} placeholder="Ex.: Guarani Kaiowá" defaultValue={missionary?.people_group ?? ""} />
      <Input id={`${uid}-org`} name="organization" label="Organização / missão (opcional)" maxLength={120} defaultValue={missionary?.organization ?? ""} />

      <Input id={`${uid}-email`} name="email" type="email" label="E-mail de contato (opcional, só a administração vê)" maxLength={150} defaultValue={missionary?.email ?? ""} />
      <Input id={`${uid}-phone`} name="phone" type="text" label="Telefone / WhatsApp (opcional, só a administração vê)" maxLength={20} defaultValue={missionary?.phone ?? ""} />

      <Textarea
        id={`${uid}-bio`}
        name="bio"
        label="Breve biografia (opcional)"
        maxLength={500}
        rows={3}
        placeholder="Conte um pouco sobre o trabalho do missionário…"
        defaultValue={missionary?.bio ?? ""}
      />

      <fieldset className="space-y-4 rounded-lg border border-stone-200 p-4">
        <legend className="px-1 text-sm font-medium text-stone-700">Apoio (aparece no site)</legend>
        <Input id={`${uid}-pix`} name="pix_key" label="Chave PIX (opcional)" maxLength={140} defaultValue={missionary?.pix_key ?? ""} />
        <Input id={`${uid}-support`} name="support_url" type="url" label="Link para apoiar pela organização (opcional)" placeholder="https://" maxLength={300} defaultValue={missionary?.support_url ?? ""} />
      </fieldset>

      {mode === "admin" && missionarioProfiles.length > 0 && (
        <div className="space-y-1">
          <label htmlFor={`${uid}-profile`} className="block text-sm font-medium text-stone-700">
            Vincular conta (opcional)
          </label>
          <select
            id={`${uid}-profile`}
            name="profile_id"
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            defaultValue={missionary?.profile_id ?? ""}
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
        <label htmlFor={`${uid}-photo`} className="block text-sm font-medium text-stone-700">
          Foto
        </label>
        <input
          id={`${uid}-photo`}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handlePhotoChange}
          disabled={isUploading}
          className="block w-full text-sm text-stone-500 file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
        />
        {isUploading && <p className="text-sm text-stone-500">Enviando imagem…</p>}
        {photoUrl && !isUploading && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl} alt="Prévia da foto" className="mt-2 h-24 w-24 rounded-lg object-cover" />
        )}
      </div>

      <Button type="submit" isLoading={isPending} disabled={isUploading} className="w-full">
        {mode === "self" || missionary ? "Salvar alterações" : "Cadastrar missionário"}
      </Button>
    </form>
  );
}