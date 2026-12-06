"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { reviewAccessRequest } from "@/lib/actions";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Alert } from "@/components/ui/Alert";
import type { AccessRequest } from "@/types/database";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(
    new Date(value)
  );
}

export function AccessRequestList({ requests }: { requests: AccessRequest[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  function review(req: AccessRequest, decision: "aprovar" | "recusar") {
    if (decision === "recusar" && !confirm(`Recusar o pedido de ${req.name}?`)) return;
    setError(null);
    setBusyId(req.id);
    startTransition(async () => {
      const result = await reviewAccessRequest(req.id, decision);
      setBusyId(null);
      if ("error" in result && result.error) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  if (requests.length === 0) {
    return <p className="text-sm text-stone-500">Nenhum pedido aguardando.</p>;
  }

  return (
    <div className="space-y-3">
      {error && <Alert variant="error">{error}</Alert>}
      <ul className="space-y-3">
        {requests.map((req) => (
          <li key={req.id}>
            <Card className="space-y-3 py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-semibold text-stone-900">{req.name}</p>
                <time className="text-xs text-stone-500" dateTime={req.created_at}>
                  {formatDate(req.created_at)}
                </time>
              </div>
              <p className="break-all text-sm text-stone-600">{req.email}</p>
              {req.organization && <p className="text-sm text-stone-600">Organização: {req.organization}</p>}
              {req.message && (
                <p className="whitespace-pre-wrap rounded-lg bg-stone-50 p-3 text-sm text-stone-700">{req.message}</p>
              )}
              <div className="flex flex-wrap gap-2">
                <Button size="sm" isLoading={isPending && busyId === req.id} disabled={isPending} onClick={() => review(req, "aprovar")}>
                  Aprovar como missionário
                </Button>
                <Button size="sm" variant="ghost" disabled={isPending} onClick={() => review(req, "recusar")}>
                  Recusar
                </Button>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
