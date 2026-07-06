-- SprintForge — runs table. PROJECT.md §9 "Database Schema".
--
-- v1 has no auth (user_id is nullable, populated in v2 - see PROJECT.md
-- §12 "v2 (Planned)"). RLS is enabled with a permissive all-access policy
-- so the anon key can read/write; this must be tightened to per-user
-- policies once Supabase Auth lands.
--
-- Indexes are deliberately deferred per PROJECT.md §9: "Deferred for v1
-- (table volume acceptable for assignment scope). Required before v2:
-- index on priority, priority_model, category, created_at, feedback."

create extension if not exists pgcrypto;

create table if not exists runs (
  id                       uuid primary key default gen_random_uuid(),
  created_at               timestamptz not null default now(),
  user_id                  uuid,

  feature_input            text not null,
  clarified_intent         text,
  clarification_chat       jsonb,
  clarification_conflicts  jsonb,
  sprint_warnings          jsonb,

  team_size                integer not null default 2,
  sprint_capacity          integer not null default 40,
  sprint_duration          integer not null default 2,

  priority_model           text check (priority_model in ('RICE', 'MoSCoW', 'Weighted Score')),
  priority                 text check (priority in ('P1', 'P2', 'P3')),
  priority_score           float8,
  priority_reason          text,

  total_story_points       integer,
  sprint_count             integer,
  category                 text,

  feedback                 text check (feedback in ('positive', 'negative')),
  refreshed_from           uuid references runs(id),

  prd_output               jsonb,
  tasks_output             jsonb,
  sprint_plan              jsonb
);

alter table runs enable row level security;

create policy "v1: allow all (no auth yet)"
  on runs
  for all
  using (true)
  with check (true);
