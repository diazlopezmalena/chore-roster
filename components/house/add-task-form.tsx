"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmojiPicker } from "@/components/house/emoji-picker";
import { DEFAULT_TASK_EMOJI } from "@/lib/task-emoji";
import type { RotationResident } from "@/lib/rotation";

interface AddTaskFormProps {
  residents: RotationResident[];
  onAdd: (formData: FormData) => void;
  onCancel: () => void;
}

export function AddTaskForm({ residents, onAdd, onCancel }: AddTaskFormProps) {
  const [resetKey, setResetKey] = useState(0);

  const nameInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameInput.current?.focus({ preventScroll: true });
  }, [resetKey]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    if (!name) return;

    onAdd(formData);
    setResetKey((key) => key + 1);
  }

  return (
    <form key={resetKey} onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="new-task-name" className="block text-sm font-semibold">
          Task name
        </label>
        <Input
          ref={nameInput}
          id="new-task-name"
          name="name"
          placeholder="e.g. Take the bins out"
          autoComplete="off"
          required
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-[auto_minmax(0,1fr)]">
        <fieldset className="min-w-0">
          <legend className="mb-2 text-sm font-semibold">Task icon</legend>
          <EmojiPicker name="emoji" defaultValue={DEFAULT_TASK_EMOJI} />
        </fieldset>

        {residents.length > 0 && (
          <div className="space-y-2">
            <label htmlFor="new-task-starter" className="block text-sm font-semibold">
              Who starts?
            </label>
            <select
              id="new-task-starter"
              name="startingResidentId"
              defaultValue=""
              aria-describedby="new-task-starter-help"
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">First in the roster</option>
              {residents.map((resident) => (
                <option key={resident.id} value={resident.id}>{resident.name}</option>
              ))}
            </select>
            <p id="new-task-starter-help" className="text-xs text-muted-foreground">
              Choose who takes the first turn for this task.
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit">
          <Plus className="h-4 w-4" />
          Create task
        </Button>
      </div>
    </form>
  );
}
