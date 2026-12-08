"use client";

import { Button } from "@/components/ui/button";

/** Primary action for a task card — solid weight, distinguishing it from the secondary Enable/Disable and tertiary Current round controls. */
export function AdvanceRotationForm({ onAdvance }: { onAdvance: () => void }) {
  return (
    <Button type="button" size="sm" onClick={onAdvance}>
      Advance
    </Button>
  );
}
