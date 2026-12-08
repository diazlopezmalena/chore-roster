-- Slice 2: House, Room, Resident
--
-- Relationships: House 1—N Room 1—N Resident.
-- Residents don't store house_id directly — it's derivable through
-- room_id -> rooms.house_id, so it isn't duplicated here.
--
-- No owner/auth linkage yet: a single implicit house is assumed until
-- authentication is introduced. RLS is intentionally left disabled for
-- the same reason — enable it once auth (and an owner_id column) exist.

create table houses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table rooms (
  id uuid primary key default gen_random_uuid(),
  house_id uuid not null references houses (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create table residents (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create index rooms_house_id_idx on rooms (house_id);
create index residents_room_id_idx on residents (room_id);
