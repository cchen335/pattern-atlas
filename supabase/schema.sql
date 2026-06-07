create extension if not exists pgcrypto;

create table if not exists public.canvas_nodes (
  id uuid primary key default gen_random_uuid(),
  zone_id text not null,
  type text not null check (type in ('text', 'image', 'link', 'person', 'video')),
  content jsonb not null default '{}'::jsonb,
  position_x double precision not null default 0,
  position_y double precision not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists canvas_nodes_zone_id_idx
  on public.canvas_nodes (zone_id);

create index if not exists canvas_nodes_created_at_idx
  on public.canvas_nodes (created_at);

create or replace function public.set_canvas_nodes_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_canvas_nodes_updated_at on public.canvas_nodes;

create trigger set_canvas_nodes_updated_at
before update on public.canvas_nodes
for each row
execute function public.set_canvas_nodes_updated_at();
