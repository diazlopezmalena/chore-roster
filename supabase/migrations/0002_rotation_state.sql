-- Rotation state: a single pointer per house recording who is currently
-- "on duty". The rotation order itself is NOT stored — it's derived
-- from residents.created_at (with id as a deterministic tiebreaker), so
-- no persistent `order` column is needed.
--
-- `on delete set null` is a safety net: if the current resident is ever
-- removed without the app-level repair logic running, the pointer goes
-- null instead of leaving a dangling reference.

create table rotation_state (
  house_id uuid primary key references houses (id) on delete cascade,
  current_resident_id uuid references residents (id) on delete set null,
  updated_at timestamptz not null default now()
);
