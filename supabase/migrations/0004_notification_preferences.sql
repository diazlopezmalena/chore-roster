-- Per-resident notification preferences. No push delivery yet — this
-- only stores what a resident wants (on/off + reminder time) so the
-- next slice can wire up an actual push service against this data
-- without further schema changes to `residents`.

create table notification_preferences (
  resident_id uuid primary key references residents (id) on delete cascade,
  reminder_enabled boolean not null default false,
  reminder_time time not null default '20:00',
  updated_at timestamptz not null default now()
);
