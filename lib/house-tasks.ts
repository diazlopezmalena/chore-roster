import type { SupabaseClient } from "@supabase/supabase-js";

export function getHouseTasks(supabase: SupabaseClient, houseId: string) {
  return supabase
    .from("tasks")
    .select("id, house_id, name, emoji, enabled, created_at, task_participants(resident_id)")
    .eq("house_id", houseId)
    .order("created_at", { ascending: true });
}
