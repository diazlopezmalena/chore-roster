"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, Pencil, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmojiPicker } from "@/components/house/emoji-picker";
import { useToast } from "@/components/toast-provider";

import { updateTask } from "@/app/(app)/house/actions";

interface EditTaskFormProps {
  taskId: string;
  name: string;
  emoji: string;
}

/** Optimistic: shows the new name/emoji immediately, reverts + toasts if the save actually fails. */
export function EditTaskForm({ taskId, name, emoji }: EditTaskFormProps) {
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(name);
  const [displayEmoji, setDisplayEmoji] = useState(emoji);
  const { showToast } = useToast();

  useEffect(() => {
    setDisplayName(name);
    setDisplayEmoji(emoji);
  }, [name, emoji]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const nextName = String(formData.get("name") ?? "").trim();
    const nextEmoji = String(formData.get("emoji") ?? "").trim() || displayEmoji;
    if (!nextName) return;

    const previousName = displayName;
    const previousEmoji = displayEmoji;
    setDisplayName(nextName);
    setDisplayEmoji(nextEmoji);
    setEditing(false);

    updateTask(taskId, { error: null }, formData).then((result) => {
      if (result.error) {
        setDisplayName(previousName);
        setDisplayEmoji(previousEmoji);
        showToast(`Couldn't save "${nextName}" — ${result.error}`);
      }
    });
  }

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="group flex items-center gap-3 text-left"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-lg">
          {displayEmoji}
        </span>
        <span className="flex items-center gap-2 text-base font-medium">
          {displayName}
          <Pencil className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
        </span>
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-2">
      <div className="flex flex-wrap items-start gap-2">
        <EmojiPicker name="emoji" defaultValue={displayEmoji} />
        <Input
          name="name"
          defaultValue={displayName}
          autoFocus
          aria-label="Task name"
          className="h-8 min-w-[8rem] flex-1"
        />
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
      </div>
    </form>
  );
}
