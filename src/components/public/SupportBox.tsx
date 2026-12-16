"use client";

import { useState } from "react";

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
    <aside className="text-on-dark rounded-sm bg-jenipapo p-6 text-white sm:p-8">
      <div className="faixa-grafismo -mx-6 -mt-6 mb-6 h-2 sm:-mx-8 sm:-mt-8" aria-hidden />
      <div>
        <h2 className="font-display text-2xl font-bold">Apoie {name.split(" ")[0]}</h2>
        <p className="mt-2 text-stone-300 dark:text-stone-600">
          Toda oferta vai direto para o missionário{organization ? ` ou para ${organization}` : ""}. O
          portal não recebe nem intermedeia valores.
        </p>

        <div className="mt-6 space-y-4">
          {pixKey && (
            <div>
              <p className="font-medium text-palha">Chave PIX</p>
              <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-center">
                <code
                  id="pix-key"
                  className="flex-1 break-all rounded-sm bg-white/10 px-3 py-2 font-mono text-sm"
                >
                  {pixKey}
                </code>
                <button
                  type="button"
                  onClick={copyPix}
                  className="rounded-md bg-urucum px-4 py-2 font-medium text-white transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-palha dark:text-jenipapo"
                >
                  {copied ? "Chave copiada" : "Copiar chave"}
                </button>
              </div>
            </div>
          )}

          {supportUrl && (
            <a
              href={supportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md px-4 py-2 font-medium ring-1 ring-white/30 transition-colors hover:bg-white/10"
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
