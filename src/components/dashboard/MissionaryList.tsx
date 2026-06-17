"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteMissionary } from "@/lib/actions";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { isSafeImageUrl } from "@/lib/utils/sanitize";
import type { MissionaryWithProfile } from "@/types/database";

interface MissionaryListProps {
  missionaries: MissionaryWithProfile[];
}

export function MissionaryList({ missionaries }: MissionaryListProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete(id: string) {
    if (!confirm("Excluir este missionário?")) return;
    startTransition(async () => {
      await deleteMissionary(id);
      router.refresh();
    });
  }

  if (missionaries.length === 0) {
    return <p className="text-stone-500">Nenhum missionário cadastrado.</p>;
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {missionaries.map((m) => (
        <li key={m.id}>
          <Card>
            <div className="flex gap-4">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-stone-200">
                {isSafeImageUrl(m.photo_url) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={m.photo_url!}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold">{m.name}</h3>
                <p className="text-sm text-emerald-800">{m.location}</p>
                {m.profiles?.email && (
                  <p className="truncate text-xs text-stone-500">{m.profiles.email}</p>
                )}
              </div>
            </div>
            <div className="mt-4">
              <Button
                variant="danger"
                size="sm"
                disabled={isPending}
                onClick={() => handleDelete(m.id)}
              >
                Excluir
              </Button>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}
