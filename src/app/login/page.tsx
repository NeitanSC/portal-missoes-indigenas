import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth/LoginForm";
import { Logo } from "@/components/layout/Header";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="text-on-dark relative hidden overflow-hidden bg-jenipapo text-white lg:flex lg:flex-col lg:justify-end lg:p-12">
        <div className="faixa-pintura absolute inset-y-0 left-0 w-7 opacity-80" aria-hidden />
        <div className="relative max-w-md pb-6 pl-10">
          <p className="font-display text-3xl italic leading-snug">
            “Ide por todo o mundo e pregai o evangelho a toda criatura.”
          </p>
          <p className="mt-3 font-medium text-palha">Marcos 16:15</p>
        </div>
      </aside>

      <main className="relative flex flex-col items-center justify-center px-4 py-12">
        <ThemeToggle className="absolute right-4 top-4" />
        <div className="w-full max-w-sm">
          <Logo className="mb-10" />
          <Suspense fallback={<p className="text-stone-500">Carregando…</p>}>
            <LoginForm />
          </Suspense>
          <Link
            href="/"
            className="mt-8 inline-block text-sm text-stone-500 hover:text-mata"
          >
            Voltar ao portal
          </Link>
        </div>
      </main>
    </div>
  );
}
