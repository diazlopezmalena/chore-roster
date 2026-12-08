-- Run against a dedicated demo database after all migrations.
begin;

insert into houses (id, name, last_rotation_check_date)
values ('10000000-0000-4000-8000-000000000001', 'The Gumtree Share House', current_date)
on conflict (id) do nothing;

insert into rooms (id, house_id, name, created_at)
values
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'Front room', '2025-01-01 08:00+00'),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'Garden room', '2025-01-02 08:00+00'),
  ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', 'Upstairs room', '2025-01-03 08:00+00')
on conflict (id) do nothing;

insert into residents (id, room_id, name)
values
  ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'Alex'),
  ('30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000002', 'Jordan'),
  ('30000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000003', 'Sam')
on conflict (id) do nothing;

insert into tasks (id, house_id, name, emoji)
values
  ('40000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'Put the bins out', '♻️'),
  ('40000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'Clean the kitchen', '🍽️'),
  ('40000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', 'Clean the bathroom', '🚽')
on conflict (id) do nothing;

insert into task_participants (task_id, resident_id)
select task.id, resident.id
from tasks as task
join rooms as room on room.house_id = task.house_id
join residents as resident on resident.room_id = room.id
where task.id in (
  '40000000-0000-4000-8000-000000000001',
  '40000000-0000-4000-8000-000000000002',
  '40000000-0000-4000-8000-000000000003'
)
and resident.id in (
  '30000000-0000-4000-8000-000000000001',
  '30000000-0000-4000-8000-000000000002',
  '30000000-0000-4000-8000-000000000003'
)
on conflict do nothing;

insert into task_rotation_state (task_id, current_resident_id)
values
  ('40000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001'),
  ('40000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000002'),
  ('40000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000003')
on conflict (task_id) do nothing;

commit;
