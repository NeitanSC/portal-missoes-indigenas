import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth/LoginForm";
import { Logo } from "@/components/layout/Header";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-emerald-950 text-white lg:flex lg:flex-col lg:justify-end lg:p-12">
        <div className="bg-grafismo absolute inset-0" aria-hidden />
        <div className="relative max-w-md">
          <p className="font-display text-3xl font-semibold leading-snug">
            “Ide por todo o mundo e pregai o evangelho a toda criatura.”
          </p>
          <p className="mt-3 text-sm text-emerald-200">Marcos 16:15</p>
        </div>
      </aside>

      <main className="flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <Logo className="mb-10" />
          <Suspense fallback={<p className="text-stone-500">Carregando…</p>}>
            <LoginForm />
          </Suspense>
          <Link
            href="/"
            className="mt-8 inline-block text-sm text-stone-500 hover:text-emerald-800"
          >
            ← Voltar ao portal
          </Link>
        </div>
      </main>
    </div>
  );
}
