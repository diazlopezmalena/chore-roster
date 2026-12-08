"use client";

import { useState } from "react";
import { ListChecks, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { InlineEdit } from "@/components/house/inline-edit";
import { DeleteButton } from "@/components/house/delete-button";
import { InviteButton } from "@/components/house/invite-button";
import { TaskParticipationPanel } from "@/components/house/task-participation-panel";
import { cn } from "@/lib/utils";
import type { Resident, Task } from "@/lib/types";

import { updateResident } from "@/app/(app)/house/actions";

interface ResidentRowProps {
  resident: Resident;
  roomName: string;
  tasks: Task[];
  participatingTaskIds: string[];
  onDelete: () => void;
}

export function ResidentRow({
  resident,
  roomName,
  tasks,
  participatingTaskIds,
  onDelete,
}: ResidentRowProps) {
  const [participationOpen, setParticipationOpen] = useState(false);
  const isPending = resident.id.startsWith("temp-");

  return (
    <div
      id={`resident-${resident.id}`}
      className={cn("flex flex-col gap-2 px-2.5 py-1.5", isPending && "opacity-60")}
    >
      <div className="flex items-center justify-between gap-2">
        {isPending ? (
          <span className="flex items-center gap-2 text-sm">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
            {resident.name}
          </span>
        ) : (
          <InlineEdit
            value={resident.name}
            action={updateResident.bind(null, resident.id)}
            label="Resident name"
            className="text-sm"
          />
        )}
        {!isPending && (
          <div className="flex items-center gap-0.5">
            {tasks.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-9 w-9"
                aria-label="Task participation"
                onClick={() => setParticipationOpen((value) => !value)}
              >
                <ListChecks className="h-4 w-4" />
              </Button>
            )}
            <InviteButton token={resident.invite_token} />
            <DeleteButton
              onDelete={onDelete}
              confirmMessage={`Remove ${resident.name} from ${roomName}?`}
              label="Remove resident"
            />
          </div>
        )}
      </div>

      {participationOpen && (
        <TaskParticipationPanel
          residentId={resident.id}
          tasks={tasks}
          participatingTaskIds={participatingTaskIds}
          onOpenChange={setParticipationOpen}
        />
      )}
    </div>
  );
}
