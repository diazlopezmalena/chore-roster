import { RosterLoadError } from "@/components/roster-load-error";
import { EmptyState } from "@/components/empty-state";
import { RotationSessionGate } from "@/components/house/rotation-session-gate";
import { TasksSection } from "@/components/house/tasks-section";
import { getHouseTasks } from "@/lib/house-tasks";
import { Home } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getOrderedResidents, getOrderedResidentsForTasks, getTaskRotationPointers, resolveRotation, type RotationResident } from "@/lib/rotation";
import { computeCurrentRound, type RoundEntry } from "@/lib/task-round";
import type { Task } from "@/lib/types";

export default async function ChoresPage() {
  const supabase = await createClient();

  const { data: house, error } = await supabase
    .from("houses")
    .select("id")
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("Failed to load house:", error.message);
    return <RosterLoadError />;
  }

  let tasks: Task[] = [];
  let houseResidents: RotationResident[] = [];
  let currentByTaskId: Record<string, RotationResident | null> = {};
  let nextByTaskId: Record<string, RotationResident | null> = {};
  let roundByTaskId: Record<string, RoundEntry[]> = {};

  if (house) {
    // Tasks and the house-wide resident list don't depend on each
    // other — fetch them concurrently instead of one after the other.
    const [tasksResult, houseResidentsResult] = await Promise.all([
      getHouseTasks(supabase, house.id),
      getOrderedResidents(supabase, house.id),
    ]);

    const { data: tasksData, error: tasksError } = tasksResult;
    if (tasksError) {
      console.error("Failed to load tasks:", tasksError.message);
      return <RosterLoadError title="Couldn’t load your chores" />;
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

    const taskIds = tasks.map((task) => task.id);
    const [residentsByTask, pointers] = await Promise.all([
      getOrderedResidentsForTasks(supabase, taskIds),
      getTaskRotationPointers(supabase, taskIds),
    ]);

    for (const task of tasks) {
      const taskResidents = residentsByTask[task.id] ?? [];
      const { current, next } = resolveRotation(taskResidents, pointers[task.id] ?? null);
      currentByTaskId[task.id] = current;
      nextByTaskId[task.id] = next;
      roundByTaskId[task.id] = computeCurrentRound(taskResidents, current?.id ?? null);
    }
  }

  if (!house) {
    return (
      <EmptyState
        icon={Home}
        title="Set up your house"
        description="Create a house before adding chores."
        action={{ label: "Go to House", href: "/house" }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <RotationSessionGate houseId={house.id} />
      <h1 className="text-3xl font-semibold tracking-tight">Chores</h1>
      <TasksSection
        houseId={house.id}
        tasks={tasks}
        residents={houseResidents}
        currentByTaskId={currentByTaskId}
        nextByTaskId={nextByTaskId}
        roundByTaskId={roundByTaskId}
      />
    </div>
  );
}
