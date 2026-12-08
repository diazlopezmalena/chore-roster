"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import {
  ensureAllTaskRotationsForHouse,
  ensureTaskRotationInitialized,
  getOrderedResidents,
  getOrderedResidentsForTask,
  repairTaskRotationIfNeeded,
  repairTaskRotationsForHouse,
  resolveRotation,
  validateAndAdvanceHouseRotation,
  type RemovedResidentPosition,
} from "@/lib/rotation";
import { DEFAULT_TASK_EMOJI } from "@/lib/task-emoji";
import type { ActionState } from "@/lib/types";

function requiredName(formData: FormData) {
  return String(formData.get("name") ?? "").trim();
}

/**
 * Runs a Supabase mutation and turns it into an ActionState the UI can
 * render — a Postgrest error becomes its message, an unexpected failure
 * (e.g. network) becomes a generic message. Nothing fails silently.
 */
async function runMutation(
  mutate: () => PromiseLike<{ error: { message: string } | null }>,
): Promise<ActionState> {
  try {
    const { error } = await mutate();
    if (error) return { error: error.message };
  } catch {
    return { error: "Something went wrong. Please try again." };
  }

  revalidatePath("/");
  revalidatePath("/house");
  return { error: null };
}

export async function createHouse(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const name = requiredName(formData);
  if (!name) return { error: "House name is required." };

  const supabase = await createClient();

  // The product supports exactly one house. Guard against creating a
  // second one (e.g. a double form submission, or a stale "create"
  // screen still mounted after a house was already created).
  const { data: existing } = await supabase.from("houses").select("id").limit(1).maybeSingle();
  if (existing) return { error: "A house already exists." };

  return runMutation(() => supabase.from("houses").insert({ name }));
}

export async function updateHouse(
  houseId: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const name = requiredName(formData);
  if (!name) return { error: "House name is required." };

  const supabase = await createClient();
  return runMutation(() =>
    supabase.from("houses").update({ name }).eq("id", houseId),
  );
}

export async function createRoom(
  houseId: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const name = requiredName(formData);
  if (!name) return { error: "Room name is required." };

  const supabase = await createClient();
  return runMutation(() =>
    supabase.from("rooms").insert({ house_id: houseId, name }),
  );
}

export async function updateRoom(
  roomId: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const name = requiredName(formData);
  if (!name) return { error: "Room name is required." };

  const supabase = await createClient();
  return runMutation(() =>
    supabase.from("rooms").update({ name }).eq("id", roomId),
  );
}

export async function deleteRoom(
  roomId: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  const supabase = await createClient();

  try {
    // Capture the room's own id/created_at (its position among other
    // rooms) plus its residents, before deleting, so every task's
    // rotation can be repaired if it was pointing at one of them.
    const { data: room } = await supabase
      .from("rooms")
      .select("id, house_id, created_at, residents(id, created_at)")
      .eq("id", roomId)
      .maybeSingle();

    const { error } = await supabase.from("rooms").delete().eq("id", roomId);
    if (error) return { error: error.message };

    if (room?.house_id) {
      for (const resident of room.residents ?? []) {
        await repairTaskRotationsForHouse(supabase, room.house_id, {
          residentId: resident.id,
          residentCreatedAt: resident.created_at,
          roomId: room.id,
          roomCreatedAt: room.created_at,
        });
      }
    }
  } catch {
    return { error: "Something went wrong. Please try again." };
  }

  revalidatePath("/");
  revalidatePath("/house");
  return { error: null };
}

export async function createResident(
  roomId: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const name = requiredName(formData);
  if (!name) return { error: "Resident name is required." };

  const supabase = await createClient();

  try {
    const { data: room } = await supabase
      .from("rooms")
      .select("house_id")
      .eq("id", roomId)
      .maybeSingle();

    const { data: resident, error } = await supabase
      .from("residents")
      .insert({ room_id: roomId, name })
      .select("id")
      .single();
    if (error) return { error: error.message };

    if (room?.house_id) {
      // New residents participate in every existing task by default —
      // the owner can uncheck specific ones afterward.
      const { data: tasks } = await supabase
        .from("tasks")
        .select("id")
        .eq("house_id", room.house_id);

      if (tasks && tasks.length > 0) {
        await supabase
          .from("task_participants")
          .insert(tasks.map((task) => ({ task_id: task.id, resident_id: resident.id })));
      }

      // The owner never has to initialize any task's rotation manually —
      // as soon as the first resident exists, every task's rotation
      // starts with them.
      await ensureAllTaskRotationsForHouse(supabase, room.house_id);
    }
  } catch {
    return { error: "Something went wrong. Please try again." };
  }

  revalidatePath("/");
  revalidatePath("/house");
  return { error: null };
}

export async function updateResident(
  residentId: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const name = requiredName(formData);
  if (!name) return { error: "Resident name is required." };

  const supabase = await createClient();
  return runMutation(() =>
    supabase.from("residents").update({ name }).eq("id", residentId),
  );
}

export async function deleteResident(
  residentId: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  const supabase = await createClient();

  try {
    const { data: resident } = await supabase
      .from("residents")
      .select("created_at, rooms!inner(id, house_id, created_at)")
      .eq("id", residentId)
      .maybeSingle()
      .overrideTypes<{ created_at: string; rooms: { id: string; house_id: string; created_at: string } | null }, { merge: false }>();

    const { error } = await supabase.from("residents").delete().eq("id", residentId);
    if (error) return { error: error.message };

    if (resident?.rooms) {
      await repairTaskRotationsForHouse(supabase, resident.rooms.house_id, {
        residentId,
        residentCreatedAt: resident.created_at,
        roomId: resident.rooms.id,
        roomCreatedAt: resident.rooms.created_at,
      });
    }
  } catch {
    return { error: "Something went wrong. Please try again." };
  }

  revalidatePath("/");
  revalidatePath("/house");
  return { error: null };
}

export async function createTask(
  houseId: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const name = requiredName(formData);
  if (!name) return { error: "Task name is required." };

  const emoji = String(formData.get("emoji") ?? "").trim() || DEFAULT_TASK_EMOJI;
  const startingResidentId = String(formData.get("startingResidentId") ?? "").trim() || null;

  const supabase = await createClient();

  try {
    const { data: task, error } = await supabase
      .from("tasks")
      .insert({ house_id: houseId, name, emoji })
      .select("id")
      .single();
    if (error) return { error: error.message };

    // New tasks include every existing resident by default — the owner
    // can uncheck specific ones afterward.
    const residents = await getOrderedResidents(supabase, houseId);
    if (residents.length > 0) {
      await supabase
        .from("task_participants")
        .insert(residents.map((resident) => ({ task_id: task.id, resident_id: resident.id })));
    }

    // Whoever the owner picked starts the rotation immediately; if they
    // didn't pick anyone, fall back to the first resident in order.
    const initialResidentId =
      startingResidentId && residents.some((resident) => resident.id === startingResidentId)
        ? startingResidentId
        : residents[0]?.id;

    if (initialResidentId) {
      await supabase
        .from("task_rotation_state")
        .insert({ task_id: task.id, current_resident_id: initialResidentId });
    }
  } catch {
    return { error: "Something went wrong. Please try again." };
  }

  revalidatePath("/");
  revalidatePath("/house");
  return { error: null };
}

export async function updateTask(
  taskId: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const name = requiredName(formData);
  if (!name) return { error: "Task name is required." };

  const emoji = String(formData.get("emoji") ?? "").trim() || DEFAULT_TASK_EMOJI;

  const supabase = await createClient();
  return runMutation(() =>
    supabase.from("tasks").update({ name, emoji }).eq("id", taskId),
  );
}

export async function setTaskEnabled(
  taskId: string,
  enabled: boolean,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  const supabase = await createClient();
  return runMutation(() =>
    supabase.from("tasks").update({ enabled }).eq("id", taskId),
  );
}

export async function deleteTask(
  taskId: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  const supabase = await createClient();
  return runMutation(() => supabase.from("tasks").delete().eq("id", taskId));
}

/** Owner action: manually moves a task's "on duty" forward to the next participating resident. */
export async function advanceTaskRotation(
  taskId: string,
  _prevState: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  const supabase = await createClient();

  const residents = await getOrderedResidentsForTask(supabase, taskId);
  if (residents.length === 0) {
    return { error: "This task has no participating residents yet." };
  }

  const { data: rotation } = await supabase
    .from("task_rotation_state")
    .select("current_resident_id")
    .eq("task_id", taskId)
    .maybeSingle();

  const { next } = resolveRotation(residents, rotation?.current_resident_id ?? null);

  return runMutation(() =>
    supabase.from("task_rotation_state").upsert(
      {
        task_id: taskId,
        current_resident_id: next!.id,
        last_rotation_date: new Date().toISOString().slice(0, 10),
      },
      { onConflict: "task_id" },
    ),
  );
}

/** Sets which tasks a resident participates in, replacing their previous selection. */
export async function updateTaskParticipation(
  residentId: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const selectedTaskIds = formData.getAll("taskIds").map(String);

  const supabase = await createClient();

  try {
    const { data: resident } = await supabase
      .from("residents")
      .select("created_at, rooms(id, created_at)")
      .eq("id", residentId)
      .maybeSingle()
      .overrideTypes<{ created_at: string; rooms: { id: string; created_at: string } | null }, { merge: false }>();
    if (!resident || !resident.rooms) return { error: "Resident not found." };

    const removedPosition: RemovedResidentPosition = {
      residentId,
      residentCreatedAt: resident.created_at,
      roomId: resident.rooms.id,
      roomCreatedAt: resident.rooms.created_at,
    };

    const { data: previousRows } = await supabase
      .from("task_participants")
      .select("task_id")
      .eq("resident_id", residentId);

    const previousTaskIds = (previousRows ?? []).map((row) => row.task_id);
    const removedTaskIds = previousTaskIds.filter((id) => !selectedTaskIds.includes(id));

    const { error: deleteError } = await supabase
      .from("task_participants")
      .delete()
      .eq("resident_id", residentId);
    if (deleteError) return { error: deleteError.message };

    if (selectedTaskIds.length > 0) {
      const { error: insertError } = await supabase
        .from("task_participants")
        .insert(selectedTaskIds.map((taskId) => ({ task_id: taskId, resident_id: residentId })));
      if (insertError) return { error: insertError.message };
    }

    // A task this resident just left needs its rotation repaired if it
    // was pointing at them. A task they just joined may need its
    // rotation initialized if it had no participants before.
    for (const taskId of removedTaskIds) {
      await repairTaskRotationIfNeeded(supabase, taskId, removedPosition);
    }
    for (const taskId of selectedTaskIds) {
      const taskResidents = await getOrderedResidentsForTask(supabase, taskId);
      await ensureTaskRotationInitialized(supabase, taskId, taskResidents);
    }
  } catch {
    return { error: "Something went wrong. Please try again." };
  }

  revalidatePath("/");
  revalidatePath("/house");
  return { error: null };
}

/**
 * Called by RotationSessionGate (client), at most once per browser
 * session per calendar day — not on every render. The database alone
 * decides whether anything actually needs to advance (via
 * houses.last_rotation_check_date); this is purely a wrapper so the
 * client can trigger that check without re-fetching the whole page
 * unless something actually changed.
 */
export async function validateHouseRotation(houseId: string): Promise<{ advanced: boolean }> {
  const supabase = await createClient();
  const advanced = await validateAndAdvanceHouseRotation(supabase, houseId);

  if (advanced) {
    revalidatePath("/");
    revalidatePath("/house");
  }

  return { advanced };
}
