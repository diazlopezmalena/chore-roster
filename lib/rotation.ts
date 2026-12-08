import type { SupabaseClient } from "@supabase/supabase-js";

export interface RotationResident {
  id: string;
  name: string;
  created_at: string;
}

/**
 * Internal shape carrying room-position info alongside a resident, used
 * only for ordering/comparison within this module. The public
 * RotationResident type stays room-agnostic so the rest of the app
 * doesn't need to know rooms are involved in ordering at all.
 */
interface ResidentWithRoomOrder extends RotationResident {
  roomId: string;
  roomCreatedAt: string;
}

/**
 * The house-wide rotation order: residents grouped by room (rooms in
 * the order they were created), and within each room, by when the
 * resident joined (id breaks ties). A new resident always lands at the
 * end of their own room's block, not the end of the whole house.
 */
function sortByRoomThenResident(residents: ResidentWithRoomOrder[]): ResidentWithRoomOrder[] {
  return [...residents].sort((a, b) => {
    if (a.roomCreatedAt !== b.roomCreatedAt) return a.roomCreatedAt < b.roomCreatedAt ? -1 : 1;
    if (a.roomId !== b.roomId) return a.roomId < b.roomId ? -1 : 1;
    if (a.created_at !== b.created_at) return a.created_at < b.created_at ? -1 : 1;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
}

async function getOrderedResidentsWithRoomOrder(
  supabase: SupabaseClient,
  houseId: string,
): Promise<ResidentWithRoomOrder[]> {
  const { data, error } = await supabase
    .from("residents")
    .select("id, name, created_at, rooms!inner(id, house_id, created_at)")
    .eq("rooms.house_id", houseId)
    .overrideTypes<{
      id: string;
      name: string;
      created_at: string;
      rooms: { id: string; created_at: string } | null;
    }[], { merge: false }>();

  if (error) {
    console.error("Failed to load ordered residents:", error.message);
  }

  const residents = (data ?? []).map((resident) => ({
    id: resident.id,
    name: resident.name,
    created_at: resident.created_at,
    roomId: resident.rooms?.id ?? "",
    roomCreatedAt: resident.rooms?.created_at ?? "",
  }));

  return sortByRoomThenResident(residents);
}

/**
 * All residents in the house, grouped by room then by join order (see
 * sortByRoomThenResident). This is the full house-wide pool — used for
 * things like "who can this new task default-include", not for an
 * individual task's rotation (see getOrderedResidentsForTask for that).
 */
export async function getOrderedResidents(
  supabase: SupabaseClient,
  houseId: string,
): Promise<RotationResident[]> {
  const residents = await getOrderedResidentsWithRoomOrder(supabase, houseId);
  return residents.map(({ id, name, created_at }) => ({ id, name, created_at }));
}

interface RawParticipantResident {
  id: string;
  name: string;
  created_at: string;
  rooms: { id: string; created_at: string } | null;
}

async function getOrderedResidentsForTaskWithRoomOrder(
  supabase: SupabaseClient,
  taskId: string,
): Promise<ResidentWithRoomOrder[]> {
  const { data, error } = await supabase
    .from("task_participants")
    .select("residents(id, name, created_at, rooms(id, created_at))")
    .eq("task_id", taskId)
    .overrideTypes<{ residents: RawParticipantResident | null }[], { merge: false }>();

  if (error) {
    console.error("Failed to load task participants:", error.message);
  }

  const rows = (data ?? [])
    .map((row) => row.residents)
    .filter((resident): resident is RawParticipantResident => resident !== null);

  const residents = rows.map((resident) => ({
    id: resident.id,
    name: resident.name,
    created_at: resident.created_at,
    roomId: resident.rooms?.id ?? "",
    roomCreatedAt: resident.rooms?.created_at ?? "",
  }));

  return sortByRoomThenResident(residents);
}

/**
 * The residents actually participating in a specific task's rotation —
 * a subset of the house's residents, per task_participants. Ordered the
 * same room-grouped way as getOrderedResidents.
 */
export async function getOrderedResidentsForTask(
  supabase: SupabaseClient,
  taskId: string,
): Promise<RotationResident[]> {
  const residents = await getOrderedResidentsForTaskWithRoomOrder(supabase, taskId);
  return residents.map(({ id, name, created_at }) => ({ id, name, created_at }));
}

/**
 * Same as getOrderedResidentsForTask, but for every task at once — one
 * query instead of one per task. Use this whenever you need multiple
 * tasks' participant lists (e.g. rendering a whole page of tasks);
 * avoids the N+1 round trips that come from calling
 * getOrderedResidentsForTask in a loop.
 */
export async function getOrderedResidentsForTasks(
  supabase: SupabaseClient,
  taskIds: string[],
): Promise<Record<string, RotationResident[]>> {
  if (taskIds.length === 0) return {};

  const { data, error } = await supabase
    .from("task_participants")
    .select("task_id, residents(id, name, created_at, rooms(id, created_at))")
    .in("task_id", taskIds)
    .overrideTypes<{ task_id: string; residents: RawParticipantResident | null }[], { merge: false }>();

  if (error) {
    console.error("Failed to load task participants:", error.message);
  }

  const byTask: Record<string, ResidentWithRoomOrder[]> = {};
  for (const row of data ?? []) {
    const resident = row.residents;
    if (!resident) continue;

    const entry: ResidentWithRoomOrder = {
      id: resident.id,
      name: resident.name,
      created_at: resident.created_at,
      roomId: resident.rooms?.id ?? "",
      roomCreatedAt: resident.rooms?.created_at ?? "",
    };

    const list = byTask[row.task_id] ?? [];
    list.push(entry);
    byTask[row.task_id] = list;
  }

  const result: Record<string, RotationResident[]> = {};
  for (const taskId of taskIds) {
    result[taskId] = sortByRoomThenResident(byTask[taskId] ?? []).map(
      ({ id, name, created_at }) => ({ id, name, created_at }),
    );
  }

  return result;
}

/**
 * Given the ordered residents and whichever one is currently "on duty"
 * for a task, returns that resident plus whoever is next. Falls back to
 * the first resident if there's no valid current pointer yet (rotation
 * not started, or the stored pointer is stale).
 */
export function resolveRotation(
  residents: RotationResident[],
  currentResidentId: string | null,
): { current: RotationResident | null; next: RotationResident | null } {
  if (residents.length === 0) return { current: null, next: null };

  const currentIndex = currentResidentId
    ? residents.findIndex((resident) => resident.id === currentResidentId)
    : -1;

  const resolvedIndex = currentIndex >= 0 ? currentIndex : 0;

  return {
    current: residents[resolvedIndex] ?? null,
    next: residents[(resolvedIndex + 1) % residents.length] ?? null,
  };
}

/**
 * The resident who should take over once the resident identified by
 * `after` is gone — the next one in room-then-join order, wrapping to
 * the first if `after` was the last resident in the cycle.
 */
function findResidentAfter(
  residents: ResidentWithRoomOrder[],
  after: { roomCreatedAt: string; roomId: string; created_at: string; id: string },
): ResidentWithRoomOrder | null {
  if (residents.length === 0) return null;

  const isAfter = (resident: ResidentWithRoomOrder) => {
    if (resident.roomCreatedAt !== after.roomCreatedAt) {
      return resident.roomCreatedAt > after.roomCreatedAt;
    }
    if (resident.roomId !== after.roomId) return resident.roomId > after.roomId;
    if (resident.created_at !== after.created_at) return resident.created_at > after.created_at;
    return resident.id > after.id;
  };

  return residents.find(isAfter) ?? residents[0] ?? null;
}

/** Identifies a removed resident's former place in the room-grouped order, for repair. */
export interface RemovedResidentPosition {
  residentId: string;
  residentCreatedAt: string;
  roomId: string;
  roomCreatedAt: string;
}

/**
 * If the removed resident is currently "on duty" for this task, moves
 * the pointer forward to whoever is next among the task's remaining
 * participants. A no-op otherwise. Shared by resident/room deletion
 * (repairTaskRotationsForHouse) and by unchecking a resident out of a
 * task (updateTaskParticipation).
 */
async function repairSingleTaskRotationIfCurrent(
  supabase: SupabaseClient,
  taskId: string,
  removed: RemovedResidentPosition,
) {
  const { data: rotation } = await supabase
    .from("task_rotation_state")
    .select("current_resident_id")
    .eq("task_id", taskId)
    .maybeSingle();

  if (rotation?.current_resident_id !== removed.residentId) return;

  const remaining = await getOrderedResidentsForTaskWithRoomOrder(supabase, taskId);
  const next = findResidentAfter(remaining, {
    roomCreatedAt: removed.roomCreatedAt,
    roomId: removed.roomId,
    created_at: removed.residentCreatedAt,
    id: removed.residentId,
  });

  await supabase
    .from("task_rotation_state")
    .update({ current_resident_id: next?.id ?? null })
    .eq("task_id", taskId);
}

/**
 * Call after deleting a resident (or a room, which cascades), once for
 * every task in the house. Repairs whichever task(s) had that resident
 * "on duty" so their rotations keep going without restarting.
 */
export async function repairTaskRotationsForHouse(
  supabase: SupabaseClient,
  houseId: string,
  removed: RemovedResidentPosition,
) {
  const { data: tasks } = await supabase
    .from("tasks")
    .select("id")
    .eq("house_id", houseId);

  for (const task of tasks ?? []) {
    await repairSingleTaskRotationIfCurrent(supabase, task.id, removed);
  }
}

/**
 * Call after a resident is unchecked from a single task (not deleted
 * entirely) — repairs just that task's rotation if it was pointing at
 * them.
 */
export async function repairTaskRotationIfNeeded(
  supabase: SupabaseClient,
  taskId: string,
  removed: RemovedResidentPosition,
) {
  await repairSingleTaskRotationIfCurrent(supabase, taskId, removed);
}

/**
 * Ensures a task_rotation_state row exists for a single task. A no-op
 * if one already does, or if there are no participating residents yet.
 */
export async function ensureTaskRotationInitialized(
  supabase: SupabaseClient,
  taskId: string,
  residents: RotationResident[],
) {
  const [firstResident] = residents;
  if (!firstResident) return;

  const { data: existing } = await supabase
    .from("task_rotation_state")
    .select("task_id")
    .eq("task_id", taskId)
    .maybeSingle();

  if (existing) return;

  await supabase
    .from("task_rotation_state")
    .insert({ task_id: taskId, current_resident_id: firstResident.id });
}

/**
 * Ensures every task in the house has its rotation initialized, using
 * each task's own participants. Called after a resident is created, so
 * the owner never has to initialize anything manually.
 */
export async function ensureAllTaskRotationsForHouse(
  supabase: SupabaseClient,
  houseId: string,
) {
  const { data: tasks } = await supabase
    .from("tasks")
    .select("id")
    .eq("house_id", houseId);

  for (const task of tasks ?? []) {
    const residents = await getOrderedResidentsForTask(supabase, task.id);
    await ensureTaskRotationInitialized(supabase, task.id, residents);
  }
}

function todayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

function daysBetween(fromDateStr: string, toDateStr: string): number {
  const from = new Date(`${fromDateStr}T00:00:00Z`);
  const to = new Date(`${toDateStr}T00:00:00Z`);
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((to.getTime() - from.getTime()) / msPerDay);
}

/**
 * Cheap, read-only, batched lookup of each task's current pointer — no
 * date comparison, no possible write. This is what Home/House use on
 * every normal render; the heavier check-and-advance logic
 * (validateAndAdvanceHouseRotation) only runs when the client's
 * session-level gate decides a day may have passed.
 */
export async function getTaskRotationPointers(
  supabase: SupabaseClient,
  taskIds: string[],
): Promise<Record<string, string | null>> {
  if (taskIds.length === 0) return {};

  const { data, error } = await supabase
    .from("task_rotation_state")
    .select("task_id, current_resident_id")
    .in("task_id", taskIds);

  if (error) {
    console.error("Failed to load task rotation pointers:", error.message);
  }

  const result: Record<string, string | null> = {};
  for (const row of data ?? []) {
    result[row.task_id] = row.current_resident_id;
  }
  return result;
}

/**
 * The one place that decides "has a day passed" and writes advances.
 * Uses a single house-wide checkpoint (houses.last_rotation_check_date)
 * rather than each task's own date — so every enabled task advances
 * together, by the same number of days, as one house-level rollover
 * event. Disabled tasks are left untouched (frozen) until re-enabled.
 *
 * Called at most once per browser session per calendar day, via the
 * client-side RotationSessionGate — never on every page render. The
 * database is still the sole source of truth for whether an advance is
 * actually due; the session gate is purely a client-side optimization
 * to avoid asking unnecessarily, not a cache of the answer itself.
 *
 * Returns whether anything was actually advanced, so the caller can
 * decide whether a refresh is worth it.
 */
export async function validateAndAdvanceHouseRotation(
  supabase: SupabaseClient,
  houseId: string,
): Promise<boolean> {
  const { data: house, error: houseError } = await supabase
    .from("houses")
    .select("last_rotation_check_date")
    .eq("id", houseId)
    .maybeSingle();

  if (houseError) {
    console.error("Failed to load rotation checkpoint:", houseError.message);
  }
  if (!house) return false;

  const daysPassed = daysBetween(house.last_rotation_check_date, todayDateString());
  if (daysPassed <= 0) return false;

  const { data: tasks, error: tasksError } = await supabase
    .from("tasks")
    .select("id")
    .eq("house_id", houseId)
    .eq("enabled", true);

  if (tasksError) {
    console.error("Failed to load tasks for rotation advance:", tasksError.message);
  }

  const taskIds = (tasks ?? []).map((task) => task.id);
  const residentsByTask = await getOrderedResidentsForTasks(supabase, taskIds);
  const pointers = await getTaskRotationPointers(supabase, taskIds);
  const today = todayDateString();

  // Every enabled task advances by the same daysPassed — one shared
  // rollover event, not an independent calendar per task.
  await Promise.all(
    taskIds.map(async (taskId) => {
      const residents = residentsByTask[taskId] ?? [];
      if (residents.length === 0) return;

      const baseline = resolveRotation(residents, pointers[taskId] ?? null).current;
      const baselineIndex = baseline
        ? residents.findIndex((resident) => resident.id === baseline.id)
        : 0;
      const newIndex = (Math.max(baselineIndex, 0) + daysPassed) % residents.length;
      const newCurrent = residents[newIndex];
      if (!newCurrent) return;

      await supabase
        .from("task_rotation_state")
        .update({ current_resident_id: newCurrent.id, last_rotation_date: today })
        .eq("task_id", taskId);
    }),
  );

  await supabase.from("houses").update({ last_rotation_check_date: today }).eq("id", houseId);

  return true;
}
