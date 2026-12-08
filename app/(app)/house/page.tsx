import { HouseView } from "@/components/house/house-view";
import { createClient } from "@/lib/supabase/server";
import { getOrderedResidents, getOrderedResidentsForTasks, getTaskRotationPointers, resolveRotation, type RotationResident } from "@/lib/rotation";
import { computeCurrentRound, type RoundEntry } from "@/lib/task-round";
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
  }

  let tasks: Task[] = [];
  let houseResidents: RotationResident[] = [];
  let participationByResident: Record<string, string[]> = {};
  let currentByTaskId: Record<string, RotationResident | null> = {};
  let nextByTaskId: Record<string, RotationResident | null> = {};
  let roundByTaskId: Record<string, RoundEntry[]> = {};

  if (house) {
    // Tasks and the house-wide resident list don't depend on each
    // other — fetch them concurrently instead of one after the other.
    const [tasksResult, houseResidentsResult] = await Promise.all([
      supabase
        .from("tasks")
        .select("id, house_id, name, emoji, enabled, created_at, task_participants(resident_id)")
        .eq("house_id", house.id)
        .order("created_at", { ascending: true }),
      getOrderedResidents(supabase, house.id),
    ]);

    const { data: tasksData, error: tasksError } = tasksResult;
    if (tasksError) {
      console.error("Failed to load tasks:", tasksError.message);
    }
    houseResidents = houseResidentsResult;

    tasks = (tasksData ?? []).map((task) => ({
      id: task.id,
      house_id: task.house_id,
      name: task.name,
      emoji: task.emoji,
      enabled: task.enabled,
      created_at: task.created_at,
    }));

    // Participation came back nested in the same query above — no
    // separate round trip needed for it.
    for (const task of tasksData ?? []) {
      for (const participant of task.task_participants ?? []) {
        const list = participationByResident[participant.resident_id] ?? [];
        list.push(task.id);
        participationByResident[participant.resident_id] = list;
      }
    }

    const taskIds = tasks.map((task) => task.id);
    // One query for every task's participant list, instead of one
    // query per task (the previous N+1 pattern).
    const residentsByTask = await getOrderedResidentsForTasks(supabase, taskIds);
    // Plain, cheap read of each task's current pointer — no date
    // comparison, no possible write. The heavier check-and-advance
    // logic only runs via RotationSessionGate, gated client-side to
    // once per session per day.
    const pointers = await getTaskRotationPointers(supabase, taskIds);

    for (const task of tasks) {
      const taskResidents = residentsByTask[task.id] ?? [];
      const { current, next } = resolveRotation(taskResidents, pointers[task.id] ?? null);
      currentByTaskId[task.id] = current;
      nextByTaskId[task.id] = next;
      roundByTaskId[task.id] = computeCurrentRound(taskResidents, current?.id ?? null);
    }
  }

  return (
    <HouseView
      house={house}
      tasks={tasks}
      houseResidents={houseResidents}
      participationByResident={participationByResident}
      currentByTaskId={currentByTaskId}
      nextByTaskId={nextByTaskId}
      roundByTaskId={roundByTaskId}
    />
  );
}
