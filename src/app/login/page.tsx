import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth/LoginForm";
import { Logo } from "@/components/layout/Header";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Cocar } from "@/components/ui/Cocar";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="text-on-dark relative hidden overflow-hidden bg-jenipapo text-white lg:flex lg:flex-col lg:justify-end lg:p-12">
        <div className="bg-trancado absolute inset-0" aria-hidden />
        <div
          className="absolute -left-32 top-1/3 h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(closest-side,rgb(168_54_30/0.45),transparent)]"
          aria-hidden
        />
        <Cocar className="absolute left-1/2 top-[14%] w-[85%] -translate-x-1/2" />
        <div className="relative max-w-md pb-6">
          <p className="font-display text-4xl italic leading-snug">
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
