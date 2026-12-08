-- Task participation: which residents are included in a task's
-- rotation. Previously every resident participated in every task
-- implicitly; this table makes that explicit and toggleable per
-- resident, per task.
--
-- Existing (task, resident) pairs are backfilled so every current
-- rotation keeps exactly the residents it already had — nothing
-- changes until an owner unchecks someone.
--
-- New residents/tasks are opted into everything by default at the
-- application layer (see house/actions.ts), so a freshly created task
-- or resident works immediately without manual setup.

create table task_participants (
  task_id uuid not null references tasks (id) on delete cascade,
  resident_id uuid not null references residents (id) on delete cascade,
  primary key (task_id, resident_id)
);

create index task_participants_resident_id_idx on task_participants (resident_id);

grant select, insert, update, delete on table task_participants to anon, authenticated;

-- Backfill: every existing resident participates in every existing
-- task within their own house.
insert into task_participants (task_id, resident_id)
select t.id, r.id
from tasks t
join rooms rm on rm.house_id = t.house_id
join residents r on r.room_id = rm.id
on conflict do nothing;
