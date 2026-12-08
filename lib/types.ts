export interface Resident {
  id: string;
  room_id: string;
  name: string;
  invite_token: string;
  created_at: string;
}

export interface Room {
  id: string;
  house_id: string;
  name: string;
  created_at: string;
  residents: Resident[];
}

export interface House {
  id: string;
  name: string;
  created_at: string;
  rooms: Room[];
}

export interface Task {
  id: string;
  house_id: string;
  name: string;
  emoji: string;
  enabled: boolean;
  created_at: string;
}

/** Shared shape returned by every Server Action so forms can show errors consistently. */
export interface ActionState {
  error: string | null;
}

export const initialActionState: ActionState = { error: null };
