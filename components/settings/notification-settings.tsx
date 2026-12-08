"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Bell } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/toast-provider";
import { getStoredResident } from "@/lib/resident-identity";

import { getNotificationPreferences, updateNotificationPreferences } from "@/app/(app)/settings/actions";

const DEFAULT_TIME = "20:00";

type PermissionStatus = "unsupported" | NotificationPermission;

function formatTime(value: string): string {
  const [hoursStr, minutes] = value.split(":");
  const hours = Number(hoursStr);
  if (Number.isNaN(hours) || !minutes) return value;
  const period = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHours}:${minutes} ${period}`;
}

export function NotificationSettings() {
  const [residentId, setResidentId] = useState<string | null>(null);
  const [residentName, setResidentName] = useState<string | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [time, setTime] = useState(DEFAULT_TIME);
  const [permission, setPermission] = useState<PermissionStatus>("unsupported");
  const [ready, setReady] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const { showToast } = useToast();

  const residentIdRef = useRef<string | null>(null);

  useEffect(() => {
    const stored = getStoredResident();
    residentIdRef.current = stored?.id ?? null;
    setResidentId(stored?.id ?? null);
    setResidentName(stored?.name ?? null);

    if (typeof window !== "undefined" && "Notification" in window) {
      setPermission(Notification.permission);
    }

    if (stored) {
      getNotificationPreferences(stored.id).then((prefs) => {
        if (prefs) {
          setEnabled(prefs.reminder_enabled);
          setTime(prefs.reminder_time.slice(0, 5));
        }
        setReady(true);
      });
    } else {
      setReady(true);
    }
  }, []);

  async function requestPermission() {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    const result = await Notification.requestPermission();
    setPermission(result);
  }

  /** Optimistic: closes immediately on save (values already reflect the in-progress edit), reverts + toasts only on real failure. */
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = residentIdRef.current;
    if (!id) {
      showToast("Select who you are first.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const previousEnabled = enabled;
    const previousTime = time;
    setExpanded(false);

    updateNotificationPreferences(id, { error: null }, formData).then((result) => {
      if (result.error) {
        setEnabled(previousEnabled);
        setTime(previousTime);
        setExpanded(true);
        showToast(`Couldn't save notification settings — ${result.error}`);
      }
    });
  }

  if (!ready) return null;

  const summary = !residentId ? "Not identified" : !enabled ? "Off" : `On · ${formatTime(time)}`;

  if (!expanded) {
    return (
      <button
        type="button"
        onClick={() => setExpanded(true)}
        className="flex w-full items-center justify-between px-4 py-4 text-left"
      >
        <span className="flex items-center gap-3 text-sm font-medium">
          <Bell className="h-4 w-4 text-muted-foreground" />
          Notifications
        </span>
        <span className="text-sm text-muted-foreground">{summary}</span>
      </button>
    );
  }

  const permissionLabel =
    permission === "unsupported"
      ? "Not supported in this browser"
      : permission === "granted"
        ? "Granted"
        : permission === "denied"
          ? "Denied"
          : "Not requested";

  return (
    <div className="flex flex-col gap-4 px-4 py-4">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-3 text-sm font-medium">
          <Bell className="h-4 w-4 text-muted-foreground" />
          Notifications
        </span>
        <span className="text-sm text-muted-foreground">{permissionLabel}</span>
      </div>

      {permission !== "unsupported" && permission !== "granted" && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={requestPermission}
          className="self-start"
        >
          Enable browser notifications
        </Button>
      )}

      {!residentId ? (
        <p className="text-sm text-muted-foreground">
          Choose who you are above to set your reminder.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="enabled"
              checked={enabled}
              onChange={(event) => setEnabled(event.target.checked)}
              className="h-4 w-4 rounded border-input"
            />
            Remind {residentName} on their trash day
          </label>

          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            Reminder time
            <Input
              type="time"
              name="time"
              value={time}
              onChange={(event) => setTime(event.target.value)}
              className="h-8 w-32"
            />
          </label>

          <div className="flex items-center gap-2">
            <Button type="submit" size="sm">
              Save
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setExpanded(false)}>
              Done
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
