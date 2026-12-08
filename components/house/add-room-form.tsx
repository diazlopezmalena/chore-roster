"use client";

import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function AddRoomForm({ onAdd }: { onAdd: (formData: FormData) => void }) {
  const [resetKey, setResetKey] = useState(0);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    if (!name) return;

    // Calling onAdd synchronously here means the parent's optimistic
    // state update happens in this same click, before any network
    // request starts — remounting via key clears the field afterward.
    onAdd(formData);
    setResetKey((key) => key + 1);
  }

  return (
    <form key={resetKey} onSubmit={handleSubmit} className="flex gap-2">
      <Input name="name" placeholder="New room name" required aria-label="New room name" />
      <Button type="submit" variant="outline">
        <Plus className="h-4 w-4" />
        Add room
      </Button>
    </form>
  );
}
