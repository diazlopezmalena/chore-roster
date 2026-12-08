"use client";

import { useRef, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function AddResidentForm({ onAdd }: { onAdd: (formData: FormData) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [resetKey, setResetKey] = useState(0);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    if (!name) return;

    onAdd(formData);
    setResetKey((key) => key + 1);
  }

  return (
    <form
      key={resetKey}
      onSubmit={handleSubmit}
      className="flex items-center gap-1.5 rounded-md border border-dashed px-2 transition-colors focus-within:border-solid focus-within:border-primary"
    >
      <button
        type="button"
        onClick={() => inputRef.current?.focus()}
        aria-label="Add resident"
        className="flex h-9 w-6 shrink-0 items-center justify-center text-muted-foreground"
      >
        <Plus className="h-4 w-4" />
      </button>
      <Input
        ref={inputRef}
        name="name"
        placeholder="Add resident"
        required
        aria-label="New resident name"
        className="h-9 flex-1 border-none bg-transparent px-0 shadow-none focus-visible:ring-0"
      />
      <Button type="submit" size="sm" variant="ghost">
        Add
      </Button>
    </form>
  );
}
