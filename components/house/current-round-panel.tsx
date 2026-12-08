"use client";

import { cn } from "@/lib/utils";
import type { RoundEntry } from "@/lib/task-round";

const STATUS_ICON: Record<RoundEntry["status"], string> = {
  completed: "✅",
  today: "👉",
  upcoming: "⏳",
};

/** Just the panel body — the open/close trigger lives in TaskCard's action row. */
export function CurrentRoundPanel({ round }: { round: RoundEntry[] }) {
  if (round.length === 0) return null;

  return (
    <div className="flex flex-col gap-1 rounded-lg border bg-background p-3">
      <span className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Current round
      </span>
      {round.map((entry) => (
        <p
          key={entry.residentId}
          className={cn(
            "text-sm",
            entry.status === "today" && "font-semibold text-primary",
            entry.status === "upcoming" && "text-muted-foreground",
          )}
        >
          {STATUS_ICON[entry.status]} {entry.dateLabel} — {entry.residentName}
          {entry.status === "today" && " (Today)"}
        </p>
      ))}
    </div>
  );
}
