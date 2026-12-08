"use client";

import { useEffect, useState } from "react";

import { getStoredResident } from "@/lib/resident-identity";
import { cn } from "@/lib/utils";

interface TaskDutyCardProps {
  emoji: string;
  name: string;
  currentResidentId: string | null;
  currentResidentName: string | null;
}

export function TaskDutyCard({
  emoji,
  name,
  currentResidentId,
  currentResidentName,
}: TaskDutyCardProps) {
  const [isMe, setIsMe] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = getStoredResident();
    setIsMe(Boolean(stored && currentResidentId && stored.id === currentResidentId));
    setMounted(true);
  }, [currentResidentId]);

  const highlighted = mounted && isMe;

  return (
    <div
      className={cn(
        "flex items-center gap-4 rounded-xl border p-4 transition-colors",
        highlighted ? "border-primary/40 bg-accent" : "bg-card",
      )}
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-background text-2xl shadow-sm">
        {emoji}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-medium">{name}</p>
        <p className="text-sm text-muted-foreground">
          {currentResidentName ? (
            <>
              Today:{" "}
              <span className="font-medium text-foreground">{currentResidentName}</span>
            </>
          ) : (
            "No one assigned"
          )}
        </p>
      </div>

      {highlighted && (
        <span className="shrink-0 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">
          Your turn
        </span>
      )}
    </div>
  );
}
