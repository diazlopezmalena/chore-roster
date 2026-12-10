"use client";

import { useEffect, useRef, useState } from "react";
import { ListChecks, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TaskCard } from "@/components/house/task-card";
import { AddTaskForm } from "@/components/house/add-task-form";
import { EmptyState } from "@/components/empty-state";
import { useToast } from "@/components/toast-provider";
import { scrollElementIntoView } from "@/lib/scroll-into-view";
import type { RotationResident } from "@/lib/rotation";
import type { RoundEntry } from "@/lib/task-round";
import type { Task } from "@/lib/types";
import { DEFAULT_TASK_EMOJI } from "@/lib/task-emoji";

import { createTask, deleteTask } from "@/app/(app)/house/actions";

interface TasksSectionProps {
  houseId: string;
  tasks: Task[];
  residents: RotationResident[];
  currentByTaskId: Record<string, RotationResident | null>;
  nextByTaskId: Record<string, RotationResident | null>;
  roundByTaskId: Record<string, RoundEntry[]>;
}

export function TasksSection({
  houseId,
  tasks: initialTasks,
  residents,
  currentByTaskId,
  nextByTaskId,
  roundByTaskId,
}: TasksSectionProps) {
  const [tasks, setTasks] = useState(initialTasks);
  const [addOpen, setAddOpen] = useState(false);
  const [lastAddedTaskId, setLastAddedTaskId] = useState<string | null>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const { showToast } = useToast();

  useEffect(() => {
    setTasks(initialTasks);
  }, [initialTasks]);

  useEffect(() => {
    if (!lastAddedTaskId) return;
    scrollElementIntoView(`task-${lastAddedTaskId}`);
    setLastAddedTaskId(null);
  }, [lastAddedTaskId]);

  function closeAddTask() {
    setAddOpen(false);
    addButton.current?.focus({ preventScroll: true });
  }

  function handleAddTask(formData: FormData) {
    const name = String(formData.get("name") ?? "").trim();
    if (!name) return;
    const emoji = String(formData.get("emoji") ?? "").trim() || DEFAULT_TASK_EMOJI;

    const tempId = `temp-${Date.now()}`;
    const optimisticTask: Task = {
      id: tempId,
      house_id: houseId,
      name,
      emoji,
      enabled: true,
      created_at: new Date().toISOString(),
    };

    // Commits synchronously, before the network call starts.
    setTasks((prev) => [...prev, optimisticTask]);
    setLastAddedTaskId(tempId);

    createTask(houseId, { error: null }, formData).then((result) => {
      if (result.error) {
        setTasks((prev) => prev.filter((task) => task.id !== tempId));
        showToast(`Couldn't add "${name}" — ${result.error}`);
      }
    });
  }

  function handleDeleteTask(task: Task, index: number) {
    setTasks((prev) => prev.filter((t) => t.id !== task.id));

    deleteTask(task.id, { error: null }, new FormData()).then((result) => {
      if (result.error) {
        setTasks((prev) => {
          const next = [...prev];
          next.splice(index, 0, task);
          return next;
        });
        showToast(`Couldn't delete "${task.name}" — ${result.error}`);
      }
    });
  }

  return (
    <section className="flex flex-col gap-4 rounded-2xl border bg-card/40 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold tracking-tight">
          Tasks <span className="text-muted-foreground">({tasks.length})</span>
        </h2>
        <Button
          ref={addButton}
          type="button"
          size="sm"
          aria-expanded={addOpen}
          aria-controls="add-task-panel"
          onClick={() => setAddOpen((value) => !value)}
        >
          <Plus className="h-4 w-4" />
          Add task
        </Button>
      </div>

      {addOpen && (
        <section
          id="add-task-panel"
          aria-labelledby="add-task-title"
          className="space-y-5 rounded-xl border border-primary/25 bg-background p-4 shadow-sm sm:p-5"
          onKeyDown={(event) => {
            if (event.key === "Escape" && !event.defaultPrevented) {
              event.preventDefault();
              closeAddTask();
            }
          }}
        >
          <div className="space-y-1">
            <h3 id="add-task-title" className="font-semibold">New recurring task</h3>
            <p className="text-sm text-muted-foreground">Add a chore to your house roster.</p>
          </div>
          <AddTaskForm residents={residents} onAdd={handleAddTask} onCancel={closeAddTask} />
        </section>
      )}

      {tasks.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title="No tasks yet"
          description="Add a recurring task, like trash or dishes, to start a rotation."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {tasks.map((task, index) => (
            <TaskCard
              key={task.id}
              task={task}
              currentResident={currentByTaskId[task.id] ?? null}
              nextResident={nextByTaskId[task.id] ?? null}
              round={roundByTaskId[task.id] ?? []}
              onDelete={() => handleDeleteTask(task, index)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
