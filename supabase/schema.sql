-- Toastmasters VPE Tool — Supabase schema
-- Run this entire file once in your Supabase project's SQL Editor
-- (Project -> SQL Editor -> New query -> paste -> Run)
--
-- NOTE: If you already ran an earlier version of this file, do NOT run this
-- one again from scratch — use supabase/migration_001.sql instead, which
-- safely updates an existing database without losing data.

create extension if not exists "pgcrypto";

-- ========== MEMBERS ==========
create table if not exists members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text,
  pathways_path text,           -- e.g. "Presentation Mastery"
  pathways_level int,           -- 1-5
  current_project text,         -- e.g. "Level 3: Connect with Storytelling"
  pathways_path_2 text,         -- optional second path, if the member is working on one
  pathways_level_2 int,
  join_date date,
  is_inducted boolean not null default false,
  mentor text,                  -- free-text name of assigned mentor
  is_active boolean not null default true,
  notes text,
  created_at timestamptz not null default now()
);

-- ========== EXTERNAL MEMBERS ==========
-- Toastmasters members from OTHER clubs who occasionally fill a role at one
-- of your meetings (e.g. a visiting evaluator). Kept separate from your own
-- roster since they don't count toward your club's rotation/fairness stats.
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

-- ========== ROLES ==========
-- Standard Toastmasters meeting roles. Clubs can edit/add their own.
create table if not exists roles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  sort_order int not null default 0
);

insert into roles (name, description, sort_order) values
  ('Toastmaster of the Day', 'Runs the meeting end-to-end', 1),
  ('General Evaluator', 'Evaluates the meeting as a whole', 2),
  ('Speaker 1', 'Delivers a prepared Pathways speech', 3),
  ('Speaker 2', 'Delivers a prepared Pathways speech', 4),
  ('Speaker 3', 'Delivers a prepared Pathways speech', 5),
  ('Speaker 4', 'Delivers a prepared Pathways speech', 6),
  ('Evaluator 1', 'Evaluates a prepared speech', 7),
  ('Evaluator 2', 'Evaluates a prepared speech', 8),
  ('Evaluator 3', 'Evaluates a prepared speech', 9),
  ('Evaluator 4', 'Evaluates a prepared speech', 10),
  ('Table Topics Master', 'Runs impromptu speaking session', 11),
  ('Table Topics Speaker', 'Gives an impromptu response', 12),
  ('Table Topics Evaluator', 'Evaluates the Table Topics session', 13),
  ('Timer', 'Tracks and signals speaking time', 14),
  ('Grammarian', 'Tracks language use, picks word of the day', 15),
  ('Ah-Counter', 'Tracks filler words and verbal crutches', 16)
on conflict (name) do nothing;

-- ========== MEETINGS ==========
create table if not exists meetings (
  id uuid primary key default gen_random_uuid(),
  meeting_date date not null,
  theme text,
  status text not null default 'planned',  -- planned | completed | cancelled
  checklist jsonb not null default '[]'::jsonb, -- [{label, done}]
  notes text,
  created_at timestamptz not null default now()
);

-- ========== ROLE ASSIGNMENTS ==========
create table if not exists role_assignments (
  id uuid primary key default gen_random_uuid(),
  meeting_id uuid not null references meetings(id) on delete cascade,
  role_id uuid not null references roles(id) on delete cascade,
  member_id uuid references members(id) on delete set null,
  external_member_id uuid references external_members(id) on delete set null,
  speech_title text,        -- only relevant for Speaker role
  project_name text,        -- only relevant for Speaker role (Pathways project)
  is_confirmed boolean not null default false,
  is_completed boolean not null default false,
  created_at timestamptz not null default now(),
  unique (meeting_id, role_id, member_id),
  check (member_id is null or external_member_id is null)
);

create index if not exists idx_role_assignments_member on role_assignments(member_id);
create index if not exists idx_role_assignments_external_member on role_assignments(external_member_id);
create index if not exists idx_role_assignments_meeting on role_assignments(meeting_id);

-- ========== Row Level Security ==========
-- This app uses a single shared password checked at the app layer (not
-- per-user Supabase auth), and the server uses the service role key for
-- all reads/writes. RLS is enabled with no public policies, so the data
-- is unreachable except via the server's service role key.
alter table members enable row level security;
alter table external_members enable row level security;
alter table roles enable row level security;
alter table meetings enable row level security;
alter table role_assignments enable row level security;
