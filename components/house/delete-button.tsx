"use client";

import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";

interface DeleteButtonProps {
  onDelete: () => void;
  confirmMessage: string;
  label: string;
}

/**
 * Purely a confirm + trigger. The optimistic removal, the actual
 * Server Action call, and any revert-on-failure all live in whichever
 * parent owns the list this item belongs to (see RoomsSection,
 * RoomCard, TasksSection).
 */
export function DeleteButton({ onDelete, confirmMessage, label }: DeleteButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="h-9 w-9"
      aria-label={label}
      onClick={() => {
        if (confirm(confirmMessage)) onDelete();
      }}
    >
      <Trash2 className="h-4 w-4" />
    </Button>
  );
}
