"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

import { InlineEdit } from "@/components/house/inline-edit";
import { CreateHouseForm } from "@/components/house/create-house-form";
import { RoomsSection } from "@/components/house/rooms-section";
import { TasksSection } from "@/components/house/tasks-section";
import { RotationSessionGate } from "@/components/house/rotation-session-gate";
import { useToast } from "@/components/toast-provider";
import type { RotationResident } from "@/lib/rotation";
import type { RoundEntry } from "@/lib/task-round";
import type { House, Task } from "@/lib/types";

import { createHouse, updateHouse } from "@/app/(app)/house/actions";

interface HouseViewProps {
  house: House | null;
  tasks: Task[];
  houseResidents: RotationResident[];
  participationByResident: Record<string, string[]>;
  currentByTaskId: Record<string, RotationResident | null>;
  nextByTaskId: Record<string, RotationResident | null>;
  roundByTaskId: Record<string, RoundEntry[]>;
}

export function HouseView({
  house: initialHouse,
  tasks,
  houseResidents,
  participationByResident,
  currentByTaskId,
  nextByTaskId,
  roundByTaskId,
}: HouseViewProps) {
  const [house, setHouse] = useState(initialHouse);
  const { showToast } = useToast();
  const isPending = house?.id.startsWith("temp-") ?? false;

  // Once the real house exists server-side (after a successful create,
  // or on any later visit), this replaces the optimistic placeholder.
  useEffect(() => {
    setHouse(initialHouse);
  }, [initialHouse]);

  function handleCreateHouse(formData: FormData) {
    const name = String(formData.get("name") ?? "").trim();
    if (!name) return;

    const optimisticHouse: House = {
      id: `temp-${Date.now()}`,
      name,
      created_at: new Date().toISOString(),
      rooms: [],
    };

    // Commits synchronously, before the network call starts — the
    // management view appears immediately with a spinner on the name.
    setHouse(optimisticHouse);

    createHouse({ error: null }, formData).then((result) => {
      if (result.error) {
        setHouse(null);
        showToast(`Couldn't create house — ${result.error}`);
      }
    });
  }

  if (!house) {
    return (
      <div className="flex flex-col items-center gap-6 py-16 text-center">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Set up your house</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Give it a name to get started.
          </p>
        </div>

        <CreateHouseForm onCreate={handleCreateHouse} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {!isPending && <RotationSessionGate houseId={house.id} />}

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Your house
        </p>
        {isPending ? (
          <span className="flex items-center gap-2 text-3xl font-semibold tracking-tight">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            {house.name}
          </span>
        ) : (
          <InlineEdit
            value={house.name}
            action={updateHouse.bind(null, house.id)}
            label="House name"
            className="text-3xl font-semibold tracking-tight"
          />
        )}
      </div>

      <RoomsSection
        houseId={house.id}
        rooms={house.rooms}
        tasks={tasks}
        participationByResident={participationByResident}
      />

      <TasksSection
        houseId={house.id}
        tasks={tasks}
        residents={houseResidents}
        currentByTaskId={currentByTaskId}
        nextByTaskId={nextByTaskId}
        roundByTaskId={roundByTaskId}
      />
    </div>
  );
}
