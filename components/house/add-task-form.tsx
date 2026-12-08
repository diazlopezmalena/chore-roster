"use client";

import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmojiPicker } from "@/components/house/emoji-picker";
import { DEFAULT_TASK_EMOJI } from "@/lib/task-emoji";
import type { RotationResident } from "@/lib/rotation";

interface AddTaskFormProps {
  residents: RotationResident[];
  onAdd: (formData: FormData) => void;
}

export function AddTaskForm({ residents, onAdd }: AddTaskFormProps) {
  const [resetKey, setResetKey] = useState(0);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    if (!name) return;

    onAdd(formData);
    setResetKey((key) => key + 1);
  }

  return (
    <form key={resetKey} onSubmit={handleSubmit} className="flex flex-wrap items-start gap-2">
      <EmojiPicker name="emoji" defaultValue={DEFAULT_TASK_EMOJI} />

      <Input
        name="name"
        placeholder="New task name"
        required
        aria-label="New task name"
        className="min-w-[10rem] flex-1"
      />

      {residents.length > 0 && (
        <select
          name="startingResidentId"
          defaultValue=""
          aria-label="Starting resident"
          className="h-9 rounded-md border border-input bg-background px-2 text-sm"
        >
          <option value="">Starts with: first in order</option>
          {residents.map((resident) => (
            <option key={resident.id} value={resident.id}>
              Starts with: {resident.name}
            </option>
          ))}
        </select>
      )}

      <Button type="submit" variant="outline">
        <Plus className="h-4 w-4" />
        Add task
      </Button>
    </form>
  );
}
