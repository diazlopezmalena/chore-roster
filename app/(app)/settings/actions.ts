"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/types";

export interface NotificationPreferences {
  reminder_enabled: boolean;
  reminder_time: string;
}

export async function getNotificationPreferences(
  residentId: string,
): Promise<NotificationPreferences | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("notification_preferences")
    .select("reminder_enabled, reminder_time")
    .eq("resident_id", residentId)
    .maybeSingle();

  if (error) {
    console.error("Failed to load notification preferences:", error.message);
    return null;
  }

  return data;
}

export async function updateNotificationPreferences(
  residentId: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const enabled = formData.get("enabled") === "on";
  const time = String(formData.get("time") ?? "").trim();

  if (!/^\d{2}:\d{2}(:\d{2})?$/.test(time)) {
    return { error: "Choose a valid reminder time." };
  }

  const supabase = await createClient();

  try {
    const { error } = await supabase.from("notification_preferences").upsert(
      {
        resident_id: residentId,
        reminder_enabled: enabled,
        reminder_time: time,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "resident_id" },
    );
    if (error) return { error: error.message };
  } catch {
    return { error: "Something went wrong. Please try again." };
  }

  revalidatePath("/settings");
  return { error: null };
}
