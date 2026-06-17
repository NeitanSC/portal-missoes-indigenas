import { Suspense } from "react";
import Link from "next/link";
import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <Suspense fallback={<p>Carregando...</p>}>
        <LoginForm />
      </Suspense>
      <Link href="/" className="mt-6 text-sm text-stone-500 hover:text-emerald-800">
        Voltar ao portal
      </Link>
    </div>
  );
}
