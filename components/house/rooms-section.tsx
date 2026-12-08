"use client";

import { useEffect, useState } from "react";
import { DoorOpen, Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { RoomCard } from "@/components/house/room-card";
import { AddRoomForm } from "@/components/house/add-room-form";
import { EmptyState } from "@/components/empty-state";
import { useToast } from "@/components/toast-provider";
import { scrollElementIntoView } from "@/lib/scroll-into-view";
import type { Room, Task } from "@/lib/types";

import { createRoom, deleteRoom } from "@/app/(app)/house/actions";

interface RoomsSectionProps {
  houseId: string;
  rooms: Room[];
  tasks: Task[];
  participationByResident: Record<string, string[]>;
}

export function RoomsSection({
  houseId,
  rooms: initialRooms,
  tasks,
  participationByResident,
}: RoomsSectionProps) {
  const [rooms, setRooms] = useState(initialRooms);
  const [addOpen, setAddOpen] = useState(false);
  const [lastAddedRoomId, setLastAddedRoomId] = useState<string | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    setRooms(initialRooms);
  }, [initialRooms]);

  useEffect(() => {
    if (!lastAddedRoomId) return;
    scrollElementIntoView(`room-${lastAddedRoomId}`);
    setLastAddedRoomId(null);
  }, [lastAddedRoomId]);

  function handleAddRoom(formData: FormData) {
    const name = String(formData.get("name") ?? "").trim();
    if (!name) return;

    const tempId = `temp-${Date.now()}`;
    const optimisticRoom: Room = {
      id: tempId,
      house_id: houseId,
      name,
      created_at: new Date().toISOString(),
      residents: [],
    };

    // Commits synchronously, before the network call starts — the card
    // appears immediately, showing a spinner until it resolves.
    setRooms((prev) => [...prev, optimisticRoom]);
    setLastAddedRoomId(tempId);

    createRoom(houseId, { error: null }, formData).then((result) => {
      if (result.error) {
        setRooms((prev) => prev.filter((room) => room.id !== tempId));
        showToast(`Couldn't add "${name}" — ${result.error}`);
      }
    });
  }

  function handleDeleteRoom(room: Room, index: number) {
    setRooms((prev) => prev.filter((r) => r.id !== room.id));

    deleteRoom(room.id, { error: null }, new FormData()).then((result) => {
      if (result.error) {
        setRooms((prev) => {
          const next = [...prev];
          next.splice(index, 0, room);
          return next;
        });
        showToast(`Couldn't delete "${room.name}" — ${result.error}`);
      }
    });
  }

  return (
    <section className="flex flex-col gap-4 rounded-2xl border bg-card/40 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold tracking-tight">
          Rooms <span className="text-muted-foreground">({rooms.length})</span>
        </h2>
        <Button type="button" size="sm" onClick={() => setAddOpen((value) => !value)}>
          <Plus className="h-4 w-4" />
          Add room
        </Button>
      </div>

      {addOpen && (
        <div className="flex flex-col gap-2 rounded-lg border bg-background p-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">New room</span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              aria-label="Close"
              onClick={() => setAddOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <AddRoomForm onAdd={handleAddRoom} />
        </div>
      )}

      {rooms.length === 0 ? (
        <EmptyState
          icon={DoorOpen}
          title="No rooms yet"
          description="Add a room, then add the residents who live in it."
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
          {rooms.map((room, index) => (
            <RoomCard
              key={room.id}
              room={room}
              tasks={tasks}
              participationByResident={participationByResident}
              onDelete={() => handleDeleteRoom(room, index)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
