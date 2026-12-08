"use client";

import type { FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast-provider";
import type { Task } from "@/lib/types";

import { updateTaskParticipation } from "@/app/(app)/house/actions";

interface TaskParticipationPanelProps {
  residentId: string;
  tasks: Task[];
  participatingTaskIds: string[];
  onOpenChange: (open: boolean) => void;
}

/** Optimistic: closes immediately on save, reopens (+ toast) only if the save actually fails. */
export function TaskParticipationPanel({
  residentId,
  tasks,
  participatingTaskIds,
  onOpenChange,
}: TaskParticipationPanelProps) {
  const { showToast } = useToast();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    onOpenChange(false);

    updateTaskParticipation(residentId, { error: null }, formData).then((result) => {
      if (result.error) {
        onOpenChange(true);
        showToast(`Couldn't update task participation — ${result.error}`);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 rounded-md border bg-background p-3">
      <span className="text-xs font-medium text-muted-foreground">Participates in</span>
      <div className="flex flex-col gap-1.5">
        {tasks.map((task) => (
          <label key={task.id} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="taskIds"
              value={task.id}
              defaultChecked={participatingTaskIds.includes(task.id)}
              className="h-4 w-4 rounded border-input"
            />
            {task.name}
          </label>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm">
          Save
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
