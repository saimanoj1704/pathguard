-- ==============================================================================
-- PATHGUARD Database Schema & Real Vellore Dataset for Supabase
-- Run this in your Supabase SQL Editor: https://supabase.com/dashboard/project/_/sql
-- ==============================================================================

-- 1. Profiles Table (Commuter vs Traffic Authority)
create table if not exists public.profiles (
  id uuid default gen_random_uuid() primary key,
  email text,
  full_name text,
  role text default 'commuter' check (role in ('commuter', 'authority')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Incidents Table (Live Disruption Reports)
create table if not exists public.incidents (
  id uuid default gen_random_uuid() primary key,
  reporter_name text default 'Anonymous Commuter',
  incident_type text not null,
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
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Incident Votes (TrustGrid Deduplication)
create table if not exists public.incident_votes (
  id uuid default gen_random_uuid() primary key,
  incident_id uuid references public.incidents(id) on delete cascade not null,
  user_id text not null,
  vote text not null check (vote in ('confirm', 'disagree')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Enable Row Level Security (RLS) & Open Public Read/Write for Hackathon
alter table public.profiles enable row level security;
alter table public.incidents enable row level security;
alter table public.incident_votes enable row level security;

create policy "Public read profiles" on public.profiles for select using (true);
create policy "Public insert profiles" on public.profiles for insert with check (true);

create policy "Public read incidents" on public.incidents for select using (true);
create policy "Public insert incidents" on public.incidents for insert with check (true);
create policy "Public update incidents" on public.incidents for update using (true);

create policy "Public read incident_votes" on public.incident_votes for select using (true);
create policy "Public insert incident_votes" on public.incident_votes for insert with check (true);

-- 5. Enable Supabase Realtime (WebSockets for instant sync)
alter publication supabase_realtime add table public.incidents;
alter publication supabase_realtime add table public.incident_votes;

-- 6. Insert Real Vellore Initial Dataset
insert into public.incidents (
  reporter_name, incident_type, road, description, latitude, longitude, severity, status, road_impact, trust_score, confirms_count, disagrees_count, rainfall_mm
) values 
(
  'Vellore Municipal Corporation Alert',
  'Waterlogging',
  'Katpadi Railway Underbridge (SUBWAY)',
  'Monsoon water accumulation 2.2 ft. Pumping engines operating. Traffic redirected via Katpadi Flyover.',
  12.9710, 79.1388, 'high', 'verified', 'restricted', 95, 24, 1, 16.5
),
(
  'Vellore Traffic Police (North Circle)',
  'Road Blockage',
  'Green Circle Junction - NH 48 Entry',
  'High-density gridlock on service road towards Bengaluru-Chennai highway. Traffic marshals manually managing flow.',
  12.9298, 79.1372, 'medium', 'verified', 'caution', 89, 18, 2, 2.1
),
(
  'VIT Campus Commuter Dispatch',
  'Construction',
  'Kangeyanallur Road - Tiruvalam Link',
  'Stormwater drain deepening and culvert reconstruction. Road narrowed to single lane alternate passing.',
  12.9725, 79.1580, 'medium', 'verified', 'caution', 84, 11, 0, 0.0
),
(
  'Highway Patrol Station 7',
  'Accident',
  'Bagayam - CMC Hospital Road near Thorapadi',
  'Collision near bus shelter. Emergency ambulance corridor clearance in progress.',
  12.8780, 79.1235, 'high', 'verified', 'closed', 93, 31, 1, 0.0
),
(
  'Citizen Report (Sathuvachari)',
  'Waterlogging',
  'Sathuvachari Collectorate Road',
  'Water ponding near low-lying culvert inlet. Slow movement of inbound city buses.',
  12.9340, 79.1720, 'medium', 'under_review', 'caution', 72, 7, 1, 8.2
);
