import { RosterLoadError } from "@/components/roster-load-error";
import { HouseView } from "@/components/house/house-view";
import { createClient } from "@/lib/supabase/server";
import { getHouseTasks } from "@/lib/house-tasks";
import type { House, Task } from "@/lib/types";

export default async function HousePage() {
  const supabase = await createClient();

  const { data: house, error } = await supabase
    .from("houses")
    .select(
      "id, name, created_at, rooms(id, house_id, name, created_at, residents(id, room_id, name, invite_token, created_at))",
    )
    .limit(1)
    .maybeSingle<House>();

  if (error) {
    console.error("Failed to load house:", error.message);
    return <RosterLoadError />;
  }

  const { data: tasksData, error: tasksError } = house
    ? await getHouseTasks(supabase, house.id)
    : { data: [], error: null };

  if (tasksError) {
    console.error("Failed to load tasks:", tasksError.message);
    return <RosterLoadError title="Couldn’t load your chores" />;
  }

  const tasks: Task[] = [];
  const participationByResident: Record<string, string[]> = {};

  for (const { task_participants: participants, ...task } of tasksData ?? []) {
    tasks.push(task);
    for (const { resident_id: residentId } of participants ?? []) {
      (participationByResident[residentId] ??= []).push(task.id);
    }
  }

  return (
    <HouseView house={house} tasks={tasks} participationByResident={participationByResident} />
  );
}
