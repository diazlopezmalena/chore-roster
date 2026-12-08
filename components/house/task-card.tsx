"use client";

import { useEffect, useState } from "react";
import { ChevronDown, Loader2 } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DeleteButton } from "@/components/house/delete-button";
import { ToggleTaskForm } from "@/components/house/toggle-task-form";
import { AdvanceRotationForm } from "@/components/house/advance-rotation-form";
import { EditTaskForm } from "@/components/house/edit-task-form";
import { CurrentRoundPanel } from "@/components/house/current-round-panel";
import { useToast } from "@/components/toast-provider";
import { cn } from "@/lib/utils";
import type { RotationResident } from "@/lib/rotation";
import type { RoundEntry } from "@/lib/task-round";
import type { Task } from "@/lib/types";

import { advanceTaskRotation } from "@/app/(app)/house/actions";

interface TaskCardProps {
  task: Task;
  currentResident: RotationResident | null;
  nextResident: RotationResident | null;
  round: RoundEntry[];
  onDelete: () => void;
}

export function TaskCard({
  task,
  currentResident,
  nextResident,
  round,
  onDelete,
}: TaskCardProps) {
  const [displayCurrent, setDisplayCurrent] = useState(currentResident);
  const [roundOpen, setRoundOpen] = useState(false);
  const { showToast } = useToast();
  const isPending = task.id.startsWith("temp-");

  useEffect(() => {
    setDisplayCurrent(currentResident);
  }, [currentResident]);

  function handleAdvance() {
    if (!nextResident) return;

    const previous = displayCurrent;
    setDisplayCurrent(nextResident);

    advanceTaskRotation(task.id, { error: null }, new FormData()).then((result) => {
      if (result.error) {
        setDisplayCurrent(previous);
        showToast(`Couldn't advance "${task.name}" — ${result.error}`);
      }
    });
  }

  return (
    <Card id={`task-${task.id}`} className={cn(isPending && "opacity-60")}>
      <CardContent className="flex flex-col gap-4 p-4">
        <div className="flex items-center justify-between gap-2">
          {isPending ? (
            <span className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-lg">
                {task.emoji}
              </span>
              <span className="flex items-center gap-2 text-base font-medium">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
                {task.name}
              </span>
            </span>
          ) : (
            <div className="flex items-center gap-2">
              <EditTaskForm taskId={task.id} name={task.name} emoji={task.emoji} />
              {!task.enabled && (
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  Disabled
                </span>
              )}
            </div>
          )}
          {!isPending && (
            <DeleteButton
              onDelete={onDelete}
              confirmMessage={`Delete "${task.name}"? Its rotation will be lost.`}
              label="Delete task"
            />
          )}
        </div>

        {!isPending && displayCurrent && (
          <p className="text-sm">
            Today: <span className="font-medium">{displayCurrent.name}</span>
          </p>
        )}

        {!isPending && (
          <>
            <div className="flex items-center gap-2">
              <AdvanceRotationForm onAdvance={handleAdvance} />
              <ToggleTaskForm taskId={task.id} enabled={task.enabled} />
              {round.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setRoundOpen((value) => !value)}
                  className="ml-auto text-muted-foreground"
                >
                  Current round
                  <ChevronDown
                    className={cn("h-4 w-4 transition-transform", roundOpen && "rotate-180")}
                  />
                </Button>
              )}
            </div>

            {roundOpen && <CurrentRoundPanel round={round} />}
          </>
        )}
      </CardContent>
    </Card>
  );
}
