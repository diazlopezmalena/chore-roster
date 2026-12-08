"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast-provider";

import { setTaskEnabled } from "@/app/(app)/house/actions";

export function ToggleTaskForm({ taskId, enabled }: { taskId: string; enabled: boolean }) {
  const [displayEnabled, setDisplayEnabled] = useState(enabled);
  const { showToast } = useToast();

  useEffect(() => {
    setDisplayEnabled(enabled);
  }, [enabled]);

  function handleClick() {
    const next = !displayEnabled;
    setDisplayEnabled(next);

    setTaskEnabled(taskId, next, { error: null }, new FormData()).then((result) => {
      if (result.error) {
        setDisplayEnabled(!next);
        showToast(`Couldn't update task — ${result.error}`);
      }
    });
  }

  return (
    <Button type="button" variant="outline" size="sm" onClick={handleClick}>
      {displayEnabled ? "Disable" : "Enable"}
    </Button>
  );
}
