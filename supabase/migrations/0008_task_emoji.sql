-- Task emoji: an explicit, owner-selected icon per task (picked from a
-- fixed list — see lib/task-emoji.ts), replacing the old name-based
-- guess. Stored so it displays consistently everywhere the task
-- appears, and so it survives independent of how the task is named.

alter table tasks add column emoji text not null default '🧺';

-- One-time backfill for tasks that already existed (in particular the
-- "Trash" task created by the 0006 migration), so they don't visually
-- regress to the generic default. Going forward, emoji only ever comes
-- from explicit selection at create/edit time, not name inference.
update tasks set emoji = '🗑' where lower(name) like '%trash%' or lower(name) like '%garbage%';
update tasks set emoji = '♻️' where lower(name) like '%recycl%';
update tasks set emoji = '🚽' where lower(name) like '%bathroom%' or lower(name) like '%toilet%';
update tasks set emoji = '🍽️' where lower(name) like '%kitchen%' or lower(name) like '%dish%';
update tasks set emoji = '🧹' where lower(name) like '%vacuum%' or lower(name) like '%clean%' or lower(name) like '%sweep%';

-- Re-grant on tasks: its original migration (0006) predates the
-- anon-role grant requirement, so this covers it (and the new column)
-- explicitly rather than assuming default privileges apply.
grant select, insert, update, delete on table tasks to anon, authenticated;
