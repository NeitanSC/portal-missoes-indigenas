"use client";

import { useState } from "react";
import { Cantos } from "@/components/ui/Ornamentos";

interface SupportBoxProps {
  name: string;
  pixKey?: string | null;
  supportUrl?: string | null;
  organization?: string | null;
}

export function SupportBox({ name, pixKey, supportUrl, organization }: SupportBoxProps) {
  const [copied, setCopied] = useState(false);

  async function copyPix() {
    if (!pixKey) return;
    try {
      await navigator.clipboard.writeText(pixKey);
    } catch {
      // Navegadores antigos: seleciona o texto para a pessoa copiar.
      const el = document.getElementById("pix-key");
      if (el) {
        const range = document.createRange();
        range.selectNodeContents(el);
        window.getSelection()?.removeAllRanges();
        window.getSelection()?.addRange(range);
      }
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  if (!pixKey && !supportUrl) return null;

  return (
    <aside className="relative overflow-hidden rounded-2xl bg-emerald-950 p-6 text-white sm:p-8">
      <div className="bg-grafismo absolute inset-0" aria-hidden />
      <Cantos className="text-amber-300/50" size="h-8 w-8" />
      <div className="relative">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">Apoie este trabalho</p>
        <h2 className="mt-2 font-display text-2xl font-semibold">Contribua com {name.split(" ")[0]}</h2>
        <p className="mt-2 text-sm text-emerald-100/90">
          Toda oferta vai direto para o missionário{organization ? ` ou para ${organization}` : ""}. O
          portal não recebe nem intermedeia valores.
        </p>

        <div className="mt-6 space-y-4">
          {pixKey && (
            <div>
              <p className="text-xs uppercase tracking-wider text-emerald-300">Chave PIX</p>
              <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-center">
                <code
                  id="pix-key"
                  className="flex-1 break-all rounded-lg bg-white/10 px-3 py-2 font-mono text-sm"
                >
                  {pixKey}
                </code>
                <button
                  type="button"
                  onClick={copyPix}
                  className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-emerald-950 transition-colors hover:bg-amber-300"
                >
                  {copied ? "Copiada!" : "Copiar chave"}
                </button>
              </div>
            </div>
          )}

          {supportUrl && (
            <a
              href={supportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/30 transition-colors hover:bg-white/10"
            >
              {organization ? `Apoiar pela ${organization}` : "Apoiar pela organização"}
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M7 17L17 7M9 7h8v8" />
              </svg>
            </a>
          )}
        </div>
      </div>
    </aside>
  );
}
