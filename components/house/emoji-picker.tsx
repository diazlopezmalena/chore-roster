"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";
import { TASK_EMOJI_OPTIONS } from "@/lib/task-emoji";

interface EmojiPickerProps {
  name: string;
  defaultValue: string;
}

export function EmojiPicker({ name, defaultValue }: EmojiPickerProps) {
  const [selected, setSelected] = useState(defaultValue);

  return (
    <div className="inline-flex flex-col gap-1">
      <input type="hidden" name={name} value={selected} />
      <div className="grid grid-cols-6 gap-1 rounded-md border p-1.5">
        {TASK_EMOJI_OPTIONS.map((option) => (
          <button
            key={option.emoji}
            type="button"
            aria-label={option.label}
            aria-pressed={option.emoji === selected}
            onClick={() => setSelected(option.emoji)}
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-md text-lg leading-none transition-colors",
              option.emoji === selected
                ? "bg-primary text-primary-foreground"
                : "hover:bg-accent",
            )}
          >
            {option.emoji}
          </button>
        ))}
      </div>
    </div>
  );
}
