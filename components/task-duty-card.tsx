import { cn } from "@/lib/utils";

interface TaskDutyCardProps {
  emoji: string;
  name: string;
  currentResidentName: string | null;
  nextResidentName: string | null;
  highlighted?: boolean;
}

export function TaskDutyCard({
  emoji,
  name,
  currentResidentName,
  nextResidentName,
  highlighted = false,
}: TaskDutyCardProps) {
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
        <p className="break-words text-base font-medium">{name}</p>
        <p className="text-sm text-muted-foreground">
          {currentResidentName ? (
            <>
              On duty:{" "}
              <span className="font-medium text-foreground">{currentResidentName}</span>
            </>
          ) : (
            "No one assigned"
          )}
        </p>
        {nextResidentName && (
          <p className="text-sm text-muted-foreground">Up next: {nextResidentName}</p>
        )}
      </div>
    </div>
  );
}
