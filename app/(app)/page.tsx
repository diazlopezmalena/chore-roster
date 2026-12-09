import { RosterLoadError } from "@/components/roster-load-error";
import { Home as HomeIcon, ListChecks, Users } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { TodayRoster } from "@/components/today-roster";
import { RotationSessionGate } from "@/components/house/rotation-session-gate";
import { createClient } from "@/lib/supabase/server";
import { getOrderedResidents, getOrderedResidentsForTasks, getTaskRotationPointers, resolveRotation } from "@/lib/rotation";

function getDateLabel(): string {
  return new Date().toLocaleDateString("en-AU", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export default async function HomePage() {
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

  if (!house) {
    return (
      <EmptyState
        icon={HomeIcon}
        title="Set up your house"
        description="Create your house to start organizing chores."
        action={{ label: "Set up house", href: "/house" }}
      />
    );
  }

  const residents = await getOrderedResidents(supabase, house.id);

  if (residents.length === 0) {
    return (
      <>
        <RotationSessionGate houseId={house.id} />
        <EmptyState
          icon={Users}
          title="No residents yet"
          description="Add residents in House before the rotation can start."
          action={{ label: "Add residents", href: "/house" }}
        />
      </>
    );
  }

  const { data: tasksData, error: tasksError } = await supabase
    .from("tasks")
    .select("id, name, emoji")
    .eq("house_id", house.id)
    .eq("enabled", true)
    .order("created_at", { ascending: true });

  if (tasksError) {
    console.error("Failed to load tasks:", tasksError.message);
    return <RosterLoadError title="Couldn’t load your chores" />;
  }

  const tasks = tasksData ?? [];

  if (tasks.length === 0) {
    return (
      <>
        <RotationSessionGate houseId={house.id} />
        <EmptyState
          icon={ListChecks}
          title="No active tasks"
          description="Add or enable a chore to start the roster."
          action={{ label: "Go to Chores", href: "/chores" }}
        />
      </>
    );
  }

  const taskIds = tasks.map((task) => task.id);
  const [residentsByTask, pointers] = await Promise.all([
    getOrderedResidentsForTasks(supabase, taskIds),
    getTaskRotationPointers(supabase, taskIds),
  ]);

  const chores = tasks.map((task) => {
    const taskResidents = residentsByTask[task.id] ?? [];
    const { current, next } = resolveRotation(taskResidents, pointers[task.id] ?? null);
    return {
      ...task,
      currentResidentId: current?.id ?? null,
      currentResidentName: current?.name ?? null,
      nextResidentName: next?.name ?? null,
    };
  });

  return (
    <div className="flex flex-col gap-6">
      <RotationSessionGate houseId={house.id} />
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Today’s chores</h1>
        <p className="mt-1 text-sm text-muted-foreground">{getDateLabel()}</p>
      </div>
      <TodayRoster chores={chores} residents={residents.map(({ id, name }) => ({ id, name }))} />
    </div>
  );
}
