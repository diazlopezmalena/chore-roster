-- Multiple recurring tasks, each with its own independent rotation.
--
-- `tasks` replaces the implicit single "Trash" rotation with any number
-- of house-wide tasks (Trash, Recycling, Bathroom, ...). All tasks
-- rotate through the same shared pool of residents — the pool doesn't
-- change per task, only the current position within it does.
--
-- `task_rotation_state` is the per-task equivalent of the old
-- `rotation_state`: one row per task, same "current resident + last
-- rotation date" shape, just keyed by task_id instead of house_id.
--
-- The house's existing rotation (if any) becomes its first task, named
-- "Trash", carrying over its current resident and last rotation date
-- so nothing resets. The old house-level `rotation_state` table is
-- then dropped — it's fully superseded by `task_rotation_state`.

create table tasks (
  id uuid primary key default gen_random_uuid(),
  house_id uuid not null references houses (id) on delete cascade,
  name text not null,
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

create index tasks_house_id_idx on tasks (house_id);

create table task_rotation_state (
  task_id uuid primary key references tasks (id) on delete cascade,
  current_resident_id uuid references residents (id) on delete set null,
  last_rotation_date date not null default current_date
);

-- Migrate: every existing house's rotation becomes its "Trash" task.
insert into tasks (house_id, name, enabled)
select id, 'Trash', true from houses;

insert into task_rotation_state (task_id, current_resident_id, last_rotation_date)
select t.id, rs.current_resident_id, rs.last_rotation_date
from tasks t
join rotation_state rs on rs.house_id = t.house_id
where t.name = 'Trash';

drop table rotation_state;
