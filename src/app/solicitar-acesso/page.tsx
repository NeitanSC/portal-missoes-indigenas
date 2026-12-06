import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/layout/Header";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { RequestAccessForm } from "@/components/auth/RequestAccessForm";

export const metadata: Metadata = {
  title: "Pedir acesso",
  description: "Missionários em campo podem pedir acesso para publicar no portal.",
};

export default function RequestAccessPage() {
  return (
    <main className="relative flex flex-1 flex-col items-center justify-center px-4 py-12">
      <ThemeToggle className="absolute right-4 top-4" />
      <div className="w-full max-w-md">
        <Logo className="mb-10" />
        <h1 className="font-display text-3xl font-semibold text-stone-900">Pedir acesso</h1>
        <p className="mb-8 mt-2 text-sm text-stone-600">
          É missionário entre os povos indígenas e quer compartilhar o seu trabalho aqui? Envie seus
          dados. Depois da aprovação, você entra só com o e-mail ou a conta Google, sem senha.
        </p>
        <RequestAccessForm />
        <p className="mt-8 text-sm text-stone-500">
          Já tem acesso?{" "}
          <Link href="/login" className="font-medium text-emerald-700 hover:text-emerald-900">
            Entrar
          </Link>
        </p>
      </div>
    </main>
  );
}
