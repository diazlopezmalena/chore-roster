"use client";

import { useEffect, useState } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { InlineEdit } from "@/components/house/inline-edit";
import { DeleteButton } from "@/components/house/delete-button";
import { AddResidentForm } from "@/components/house/add-resident-form";
import { ResidentRow } from "@/components/house/resident-row";
import { useToast } from "@/components/toast-provider";
import { cn } from "@/lib/utils";
import { scrollElementIntoView } from "@/lib/scroll-into-view";
import type { Resident, Room, Task } from "@/lib/types";
import { Loader2 } from "lucide-react";

import { createResident, deleteResident, updateRoom } from "@/app/(app)/house/actions";

interface RoomCardProps {
  room: Room;
  tasks: Task[];
  participationByResident: Record<string, string[]>;
  onDelete: () => void;
}

export function RoomCard({ room, tasks, participationByResident, onDelete }: RoomCardProps) {
  const [residents, setResidents] = useState(room.residents);
  const [lastAddedResidentId, setLastAddedResidentId] = useState<string | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    setResidents(room.residents);
  }, [room.residents]);

  useEffect(() => {
    if (!lastAddedResidentId) return;
    scrollElementIntoView(`resident-${lastAddedResidentId}`);
    setLastAddedResidentId(null);
  }, [lastAddedResidentId]);

  function handleAddResident(formData: FormData) {
    const name = String(formData.get("name") ?? "").trim();
    if (!name) return;

    const tempId = `temp-${Date.now()}`;
    const optimisticResident: Resident = {
      id: tempId,
      room_id: room.id,
      name,
      invite_token: tempId,
      created_at: new Date().toISOString(),
    };

    // Commits before the network call starts, so the row appears
    // instantly (with a spinner — see ResidentRow's isPending check).
    setResidents((prev) => [...prev, optimisticResident]);
    setLastAddedResidentId(tempId);

    createResident(room.id, { error: null }, formData).then((result) => {
      if (result.error) {
        setResidents((prev) => prev.filter((resident) => resident.id !== tempId));
        showToast(`Couldn't add "${name}" — ${result.error}`);
      }
    });
  }

  function handleDeleteResident(resident: Resident, index: number) {
    setResidents((prev) => prev.filter((r) => r.id !== resident.id));

    deleteResident(resident.id, { error: null }, new FormData()).then((result) => {
      if (result.error) {
        setResidents((prev) => {
          const next = [...prev];
          next.splice(index, 0, resident);
          return next;
        });
        showToast(`Couldn't remove ${resident.name} — ${result.error}`);
      }
    });
  }

  const isPending = room.id.startsWith("temp-");

  return (
    <Card id={`room-${room.id}`} className={cn(isPending && "opacity-60")}>
      <CardContent className="flex flex-col gap-2.5 p-3.5">
        <div className="flex items-center justify-between gap-2">
          {isPending ? (
            <span className="flex items-center gap-2 text-base font-semibold">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
              {room.name}
            </span>
          ) : (
            <InlineEdit
              value={room.name}
              action={updateRoom.bind(null, room.id)}
              label="Room name"
              className="text-base font-semibold"
            />
          )}
          {!isPending && (
            <DeleteButton
              onDelete={onDelete}
              confirmMessage={`Delete "${room.name}" and its residents?`}
              label="Delete room"
            />
          )}
        </div>

        {residents.length === 0 ? (
          <p className="px-1 text-sm text-muted-foreground">No residents yet.</p>
        ) : (
          <div className="flex flex-col divide-y overflow-hidden rounded-lg border">
            {residents.map((resident, index) => (
              <ResidentRow
                key={resident.id}
                resident={resident}
                roomName={room.name}
                tasks={tasks}
                participatingTaskIds={participationByResident[resident.id] ?? []}
                onDelete={() => handleDeleteResident(resident, index)}
              />
            ))}
          </div>
        )}

        {!isPending && <AddResidentForm onAdd={handleAddResident} />}
      </CardContent>
    </Card>
  );
}
