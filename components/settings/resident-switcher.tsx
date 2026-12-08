"use client";

import { useEffect, useState } from "react";
import { User } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  getStoredResident,
  setStoredResident,
  type StoredResident,
} from "@/lib/resident-identity";

interface ResidentSwitcherProps {
  residents: { id: string; name: string }[];
}

export function ResidentSwitcher({ residents }: ResidentSwitcherProps) {
  const [current, setCurrent] = useState<StoredResident | null>(null);
  const [switching, setSwitching] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setCurrent(getStoredResident());
    setMounted(true);
  }, []);

  function choose(resident: { id: string; name: string }) {
    setStoredResident(resident);
    setCurrent(resident);
    setSwitching(false);
  }

  // Avoids a hydration mismatch — the stored resident is only known client-side.
  if (!mounted) return null;

  if (switching) {
    return (
      <div className="flex flex-col gap-2 px-4 py-4">
        <span className="flex items-center gap-3 text-sm font-medium">
          <User className="h-4 w-4 text-muted-foreground" />
          Who are you?
        </span>
        <div className="flex flex-col gap-1.5">
          {residents.map((resident) => (
            <Button
              key={resident.id}
              variant="outline"
              size="sm"
              onClick={() => choose(resident)}
            >
              {resident.name}
            </Button>
          ))}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setSwitching(false)}
          className="self-start"
        >
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setSwitching(true)}
      className="flex w-full items-center justify-between px-4 py-4 text-left"
    >
      <span className="flex items-center gap-3 text-sm font-medium">
        <User className="h-4 w-4 text-muted-foreground" />
        {current ? current.name : "Not identified"}
      </span>
      <span className="text-sm text-primary">Switch</span>
    </button>
  );
}
