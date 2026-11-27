-- ==============================================================================
-- PATHGUARD Database Schema for Supabase
-- Run this script in your Supabase SQL Editor (https://supabase.com/dashboard/project/_/sql)
-- ==============================================================================

-- 1. Profiles Table (Commuter vs Traffic Authority)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text,
  role text default 'commuter' check (role in ('commuter', 'authority')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Incidents Table (Live Disruption Reports)
create table if not exists public.incidents (
  id uuid default gen_random_uuid() primary key,
  reporter_id uuid references public.profiles(id) on delete set null,
  reporter_name text default 'Anonymous Commuter',
  incident_type text not null check (incident_type in ('Waterlogging', 'Accident', 'Road Blockage', 'Construction', 'Heavy Rainfall', 'Pothole / Damaged Road')),
  road text not null,
  description text not null,
  latitude double precision not null,
  longitude double precision not null,
  severity text default 'medium' check (severity in ('low', 'medium', 'high')),
  status text default 'pending' check (status in ('pending', 'under_review', 'verified', 'rejected', 'resolved')),
  road_impact text default 'caution' check (road_impact in ('safe', 'caution', 'restricted', 'closed')),
  trust_score integer default 50,
  confirms_count integer default 1,
  disagrees_count integer default 0,
  rainfall_mm double precision default 0,
  verified_by uuid references public.profiles(id) on delete set null,
  verified_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Incident Votes (TrustGrid Deduplication: 1 vote per user per incident)
create table if not exists public.incident_votes (
  id uuid default gen_random_uuid() primary key,
  incident_id uuid references public.incidents(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  vote text not null check (vote in ('confirm', 'disagree')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (incident_id, user_id)
);

-- 4. Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.incidents enable row level security;
alter table public.incident_votes enable row level security;

-- Policies
create policy "Allow public read access to profiles" on public.profiles for select using (true);
create policy "Allow users to update own profile" on public.profiles for update using (auth.uid() = id);

create policy "Allow public read access to incidents" on public.incidents for select using (true);
create policy "Allow authenticated/anon insert into incidents" on public.incidents for insert with check (true);
create policy "Allow updates to incidents" on public.incidents for update using (true);

create policy "Allow public read access to incident_votes" on public.incident_votes for select using (true);
create policy "Allow insert into incident_votes" on public.incident_votes for insert with check (true);

-- Enable Supabase Realtime for incidents and votes
alter publication supabase_realtime add table public.incidents;
alter publication supabase_realtime add table public.incident_votes;
