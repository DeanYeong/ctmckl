-- Migration 001 — run this in your Supabase SQL Editor if you already ran
-- the original schema.sql once. It safely updates your existing database:
-- adds new roster fields, adds the external-members feature, and expands
-- Speaker/Evaluator into 4 slots each (renaming, not deleting, so any
-- existing assignments are kept). Safe to run more than once.

-- 1. New member roster fields
alter table members add column if not exists pathways_path_2 text;
alter table members add column if not exists pathways_level_2 int;
alter table members add column if not exists join_date date;
alter table members add column if not exists is_inducted boolean not null default false;
alter table members add column if not exists mentor text;

-- 2. External members (guest role players from other clubs)
create table if not exists external_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text,
  club_name text,
  pathways_path text,
  pathways_level int,
  notes text,
  created_at timestamptz not null default now()
);
alter table external_members enable row level security;

-- 3. Let role assignments point to an external member instead of a club member
alter table role_assignments
  add column if not exists external_member_id uuid references external_members(id) on delete set null;

create index if not exists idx_role_assignments_external_member
  on role_assignments(external_member_id);

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'role_assignments_member_xor_external'
  ) then
    alter table role_assignments
      add constraint role_assignments_member_xor_external
      check (member_id is null or external_member_id is null);
  end if;
end $$;

-- 4. Expand Speaker/Evaluator into 4 slots each, add Table Topics Evaluator,
--    remove Listener / Vote Counter.
delete from roles where name = 'Listener / Vote Counter';

-- Rename (not delete) the originals so existing assignments stay linked.
update roles set name = 'Speaker 1', sort_order = 3 where name = 'Speaker';
update roles set name = 'Evaluator 1', sort_order = 7 where name = 'Evaluator';

insert into roles (name, description, sort_order) values
  ('Speaker 2', 'Delivers a prepared Pathways speech', 4),
  ('Speaker 3', 'Delivers a prepared Pathways speech', 5),
  ('Speaker 4', 'Delivers a prepared Pathways speech', 6),
  ('Evaluator 2', 'Evaluates a prepared speech', 8),
  ('Evaluator 3', 'Evaluates a prepared speech', 9),
  ('Evaluator 4', 'Evaluates a prepared speech', 10),
  ('Table Topics Evaluator', 'Evaluates the Table Topics session', 13)
on conflict (name) do nothing;

-- Keep the agenda ordering sensible
update roles set sort_order = 1 where name = 'Toastmaster of the Day';
update roles set sort_order = 2 where name = 'General Evaluator';
update roles set sort_order = 11 where name = 'Table Topics Master';
update roles set sort_order = 12 where name = 'Table Topics Speaker';
update roles set sort_order = 14 where name = 'Timer';
update roles set sort_order = 15 where name = 'Grammarian';
update roles set sort_order = 16 where name = 'Ah-Counter';
