"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

export default function Error({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-semibold text-stone-900">
        Algo deu errado
      </h1>
      <p className="mt-3 max-w-md text-stone-600">
        Pode ser a conexão. Tente de novo em alguns instantes.
      </p>
      <Button className="mt-8" onClick={() => unstable_retry()}>
        Tentar novamente
      </Button>
    </main>
  );
}
