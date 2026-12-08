import type { RotationResident } from "@/lib/rotation";

export type RoundEntryStatus = "completed" | "today" | "upcoming";

export interface RoundEntry {
  residentId: string;
  residentName: string;
  dateLabel: string;
  status: RoundEntryStatus;
}

/**
 * Computes the current rotation "round" — one pass through a task's
 * ordered participants, centered on whoever is on duty today — purely
 * derived from the existing rotation pointer (today's resident + their
 * position in the order). Nothing is stored: this is a display-only
 * projection, not a history table, and it never extends beyond one
 * round (no round numbers, no infinite history).
 */
export function computeCurrentRound(
  residents: RotationResident[],
  currentResidentId: string | null,
): RoundEntry[] {
  if (residents.length === 0) return [];

  const currentIndex = currentResidentId
    ? residents.findIndex((resident) => resident.id === currentResidentId)
    : -1;
  const todayIndex = currentIndex >= 0 ? currentIndex : 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return residents.map((resident, index) => {
    const date = new Date(today);
    date.setDate(date.getDate() + (index - todayIndex));

    const status: RoundEntryStatus =
      index < todayIndex ? "completed" : index === todayIndex ? "today" : "upcoming";

    return {
      residentId: resident.id,
      residentName: resident.name,
      dateLabel: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      status,
    };
  });
}
