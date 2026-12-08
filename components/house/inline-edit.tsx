"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, Pencil, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/toast-provider";
import type { ActionState } from "@/lib/types";
import { cn } from "@/lib/utils";

interface InlineEditProps {
  value: string;
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  label: string;
  className?: string;
}

/**
 * Click a name to edit it in place. Optimistic: the new value shows
 * immediately and edit mode closes right away, before the server has
 * responded. If the save actually fails, it reverts to the previous
 * value and shows a toast.
 */
export function InlineEdit({ value, action, label, className }: InlineEditProps) {
  const [editing, setEditing] = useState(false);
  const [displayValue, setDisplayValue] = useState(value);
  const { showToast } = useToast();

  // Stay in sync with fresh server data once it arrives.
  useEffect(() => {
    setDisplayValue(value);
  }, [value]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const nextValue = String(formData.get("name") ?? "").trim();
    if (!nextValue) return;

    const previousValue = displayValue;
    setDisplayValue(nextValue);
    setEditing(false);

    action({ error: null }, formData).then((result) => {
      if (result.error) {
        setDisplayValue(previousValue);
        showToast(`Couldn't rename to "${nextValue}" — ${result.error}`);
      }
    });
  }

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        className={cn("group flex items-center gap-2 text-left", className)}
      >
        {displayValue}
        <Pencil className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <Input name="name" defaultValue={displayValue} autoFocus aria-label={label} className="h-8" />
      <Button type="submit" size="icon" variant="ghost" className="h-9 w-9" aria-label="Save">
        <Check className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="h-9 w-9"
        aria-label="Cancel"
        onClick={() => setEditing(false)}
      >
        <X className="h-4 w-4" />
      </Button>
    </form>
  );
}
