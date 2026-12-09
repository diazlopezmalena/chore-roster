"use client";

import { CloudOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";

export function RosterLoadError({ title = "Couldn’t load your house" }: { title?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <section className="flex flex-col items-center gap-4 rounded-xl border border-dashed px-6 py-12 text-center">
      <CloudOff aria-hidden="true" className="h-8 w-8 text-muted-foreground" />
      <div role="status">
        <h1 className="text-lg font-semibold">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {pending ? "Trying again…" : "We couldn’t fetch the data. Try again in a moment."}
        </p>
      </div>
      <Button
        type="button"
        size="sm"
        disabled={pending}
        onClick={() => startTransition(() => router.refresh())}
      >
        Try again
      </Button>
    </section>
  );
}
