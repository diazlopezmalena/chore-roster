-- House-level rotation checkpoint: replaces per-task date tracking as
-- the source of truth for "has a day passed since the rotation was
-- last validated". All enabled tasks advance together based on this
-- one shared date, rather than each task tracking its own independent
-- calendar. task_rotation_state.last_rotation_date is left in place
-- (still stamped on manual "Advance") but is no longer read to decide
-- whether an automatic advance is due.

alter table houses add column last_rotation_check_date date not null default current_date;

grant select, insert, update, delete on table houses to anon, authenticated;
