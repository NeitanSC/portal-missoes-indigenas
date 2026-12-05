"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteMissionary } from "@/lib/actions";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { isSafeImageUrl } from "@/lib/utils/sanitize";
import { MissionaryForm } from "@/components/dashboard/MissionaryForm";
import type { MissionaryWithProfile, Profile } from "@/types/database";

interface MissionaryListProps {
  missionaries: MissionaryWithProfile[];
  missionarioProfiles?: Pick<Profile, "id" | "email">[];
}

export function MissionaryList({ missionaries, missionarioProfiles = [] }: MissionaryListProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [editingId, setEditingId] = useState<string | null>(null);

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
        <li key={m.id} className={editingId === m.id ? "sm:col-span-2" : undefined}>
          <Card>
            {editingId === m.id ? (
              <>
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-semibold">Editar {m.name}</h3>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="text-sm text-stone-500 hover:text-stone-800"
                  >
                    Cancelar
                  </button>
                </div>
                <MissionaryForm
                  missionary={m}
                  missionarioProfiles={missionarioProfiles}
                  onDone={() => setEditingId(null)}
                />
              </>
            ) : (
              <>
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
            {m.bio && <p className="mt-3 line-clamp-2 text-sm text-stone-600">{m.bio}</p>}
            <div className="mt-4 flex gap-2">
              <Button variant="secondary" size="sm" onClick={() => setEditingId(m.id)}>
                Editar
              </Button>
              <Button
                variant="danger"
                size="sm"
                disabled={isPending}
                onClick={() => handleDelete(m.id)}
              >
                Excluir
              </Button>
            </div>
              </>
            )}
          </Card>
        </li>
      ))}
    </ul>
  );
}
