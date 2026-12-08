-- Resident invitations: each resident gets a unique, unguessable token
-- used to build a shareable "who are you" link. There's no auth yet —
-- this only identifies which resident (and room) a link belongs to.
-- The actual "who am I" selection is stored client-side (localStorage),
-- not on the server.

alter table residents
  add column invite_token uuid not null default gen_random_uuid();

create unique index residents_invite_token_idx on residents (invite_token);
