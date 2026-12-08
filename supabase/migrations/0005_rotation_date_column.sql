-- Rename/retype the rotation pointer's timestamp to a plain date,
-- matching how it's actually used: comparing "how many calendar days
-- have passed" to auto-advance the rotation, not tracking exact
-- modification time.

alter table rotation_state rename column updated_at to last_rotation_date;
alter table rotation_state alter column last_rotation_date type date using last_rotation_date::date;
alter table rotation_state alter column last_rotation_date set default current_date;
