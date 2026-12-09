"use client";

import { useEffect, useState } from "react";

import { TaskDutyCard } from "@/components/task-duty-card";
import { getStoredResident, setStoredResident, type StoredResident } from "@/lib/resident-identity";

interface Chore {
  id: string;
  emoji: string;
  name: string;
  currentResidentId: string | null;
  currentResidentName: string | null;
  nextResidentName: string | null;
}

function ChoreList({ chores, highlighted }: { chores: Chore[]; highlighted?: boolean }) {
  return (
    <ul className="flex flex-col gap-3">
      {chores.map((chore) => (
        <li key={chore.id}>
          <TaskDutyCard {...chore} highlighted={highlighted} />
        </li>
      ))}
    </ul>
  );
}

export function TodayRoster({
  chores,
  residents,
}: {
  chores: Chore[];
  residents: StoredResident[];
}) {
  const [selectedId, setSelectedId] = useState("");

  useEffect(() => {
    setSelectedId(getStoredResident()?.id ?? "");
  }, []);

  const current = residents.find((resident) => resident.id === selectedId);
  const yours = current ? chores.filter((chore) => chore.currentResidentId === current.id) : [];
  const others = current ? chores.filter((chore) => chore.currentResidentId !== current.id) : chores;

  function choose(id: string) {
    const resident = residents.find((item) => item.id === id);
    if (!resident) return;
    setStoredResident(resident);
    setSelectedId(id);
  }

  return (
    <>
      <label className="flex flex-wrap items-center gap-3 text-sm font-medium">
        {current ? "Viewing as" : "Who are you?"}
        <select
          value={current?.id ?? ""}
          onChange={(event) => choose(event.target.value)}
          className="min-h-9 max-w-full rounded-md border bg-background px-3 text-sm"
        >
          <option value="" disabled>Choose your name</option>
          {residents.map((resident) => (
            <option key={resident.id} value={resident.id}>{resident.name}</option>
          ))}
        </select>
      </label>
      {current && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Your turn</h2>
          {yours.length ? (
            <ChoreList chores={yours} highlighted />
          ) : (
            <p className="text-sm text-muted-foreground">You’re not on duty for any chores today.</p>
          )}
        </section>
      )}
      {others.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">{current ? "Other chores" : "On duty today"}</h2>
          <ChoreList chores={others} />
        </section>
      )}
    </>
  );
}
