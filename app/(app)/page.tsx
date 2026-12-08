import { Home as HomeIcon, ListChecks, Users } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { TaskDutyCard } from "@/components/task-duty-card";
import { RotationSessionGate } from "@/components/house/rotation-session-gate";
import { createClient } from "@/lib/supabase/server";
import { getOrderedResidents, getOrderedResidentsForTasks, getTaskRotationPointers, resolveRotation } from "@/lib/rotation";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 5) return "Good night";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function getDateLabel(): string {
  return new Date().toLocaleDateString("en-US", {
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
  }

  const tasks = tasksData ?? [];

  if (tasks.length === 0) {
    return (
      <>
        <RotationSessionGate houseId={house.id} />
        <EmptyState
          icon={ListChecks}
          title="No active tasks"
          description="Add or enable a task in House to start a rotation."
          action={{ label: "Add a task", href: "/house" }}
        />
      </>
    );
  }

  const residentsByTask = await getOrderedResidentsForTasks(
    supabase,
    tasks.map((task) => task.id),
  );
  const pointers = await getTaskRotationPointers(
    supabase,
    tasks.map((task) => task.id),
  );

  const taskRotations = tasks.map((task) => {
    const taskResidents = residentsByTask[task.id] ?? [];
    const { current } = resolveRotation(taskResidents, pointers[task.id] ?? null);
    return { task, current };
  });

  return (
    <div className="flex flex-col gap-6">
      <RotationSessionGate houseId={house.id} />

      <div>
        <p className="text-sm text-muted-foreground">{getDateLabel()}</p>
        <h1 className="text-2xl font-semibold tracking-tight">{getGreeting()}</h1>
      </div>

      <div className="flex flex-col gap-3">
        {taskRotations.map(({ task, current }) => (
          <TaskDutyCard
            key={task.id}
            emoji={task.emoji}
            name={task.name}
            currentResidentId={current?.id ?? null}
            currentResidentName={current?.name ?? null}
          />
        ))}
      </div>
    </div>
  );
}
