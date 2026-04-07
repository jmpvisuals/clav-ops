-- Clav Ops Database Schema
-- Run this in your Supabase SQL Editor

-- Segments table
create table if not exists segments (
  id uuid default gen_random_uuid() primary key,
  text text not null,
  category text default 'Other',
  size text default 'Small' check (size in ('Small', 'Medium', 'Large', 'Mega')),
  collab boolean default false,
  source text default 'Original',
  origin text default '',
  status text default 'Unset' check (status in ('YES', 'MAYBE', 'NO', 'Unset')),
  scheduled_date date,
  priority_notes text default '',
  team_notes text default '',
  done boolean default false,
  swerve boolean default false,
  display_order integer default 0,
  created_at timestamp with time zone default now()
);

-- Categories table
create table if not exists categories (
  id uuid default gen_random_uuid() primary key,
  name text unique not null
);

-- Seed default categories
insert into categories (name) values
  ('Game Show'),
  ('Recurring Series'),
  ('Collab'),
  ('Stunt'),
  ('Reality / Dating'),
  ('Big Production'),
  ('Give Back'),
  ('Challenge'),
  ('IRL'),
  ('Operations'),
  ('Other')
on conflict (name) do nothing;

-- Enable real-time for segments table
alter publication supabase_realtime add table segments;

-- Row Level Security (open for now — internal tool)
alter table segments enable row level security;
alter table categories enable row level security;

create policy "Allow all access to segments" on segments
  for all using (true) with check (true);

create policy "Allow all access to categories" on categories
  for all using (true) with check (true);
