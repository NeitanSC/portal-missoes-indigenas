"use client";

import { useState } from "react";
import { uploadImage } from "@/lib/actions";

interface ImageUploaderProps {
  /** Nome do campo enviado no formulário (um input hidden por imagem). */
  name: string;
  initialUrls?: string[];
  max?: number;
  onError?: (message: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
}

export function ImageUploader({
  name,
  initialUrls = [],
  max = 10,
  onError,
  onUploadingChange,
}: ImageUploaderProps) {
  const [urls, setUrls] = useState<string[]>(initialUrls);
  const [uploading, setUploading] = useState(0);

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const files = Array.from(input.files ?? []).slice(0, max - urls.length);
    input.value = "";
    if (files.length === 0) return;

    setUploading(files.length);
    onUploadingChange?.(true);
    // Envia uma por vez: mais estável em conexões fracas do campo.
    for (const file of files) {
      const formData = new FormData();
      formData.append("file", file);
      const result = await uploadImage(formData, "post-images");
      setUploading((n) => n - 1);
      if (result.error) {
        onError?.(`${file.name}: ${result.error}`);
        continue;
      }
      if (result.url) setUrls((prev) => [...prev, result.url!]);
    }
    onUploadingChange?.(false);
  }

  const remaining = max - urls.length;

  return (
    <div className="space-y-3">
      <span className="block text-sm font-medium text-stone-700">
        Fotos <span className="font-normal text-stone-500">(opcional, até {max})</span>
      </span>

      {urls.map((url) => (
        <input key={url} type="hidden" name={name} value={url} />
      ))}

      {(urls.length > 0 || uploading > 0) && (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {urls.map((url, i) => (
            <li key={url} className="group relative aspect-square overflow-hidden rounded-lg bg-stone-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt={`Foto ${i + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => setUrls((prev) => prev.filter((u) => u !== url))}
                className="absolute right-1 top-1 rounded-full bg-stone-900/70 px-2 py-0.5 text-xs font-medium text-white hover:bg-red-600"
                aria-label={`Remover foto ${i + 1}`}
              >
                Remover
              </button>
            </li>
          ))}
          {Array.from({ length: uploading }).map((_, i) => (
            <li
              key={`up-${i}`}
              className="flex aspect-square animate-pulse items-center justify-center rounded-lg bg-stone-100 text-xs text-stone-500"
            >
              Enviando…
            </li>
          ))}
        </ul>
      )}

      {remaining > 0 && (
        <label className="flex cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-stone-300 px-4 py-6 text-sm text-stone-600 transition-colors hover:border-emerald-500 hover:bg-emerald-50/50">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            onChange={handleChange}
            disabled={uploading > 0}
            className="sr-only"
          />
          {uploading > 0 ? "Aguarde o envio…" : "Toque para escolher fotos"}
        </label>
      )}
    </div>
  );
}
