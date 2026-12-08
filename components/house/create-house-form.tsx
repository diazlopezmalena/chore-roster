"use client";

import { useRef } from "react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function CreateHouseForm({ onCreate }: { onCreate: (formData: FormData) => void }) {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={(formData) => {
        onCreate(formData);
        formRef.current?.reset();
      }}
      className="flex w-full max-w-sm flex-col gap-3"
    >
      <Input name="name" placeholder="e.g. Maple Street" required aria-label="House name" />
      <Button type="submit">Create house</Button>
    </form>
  );
}
