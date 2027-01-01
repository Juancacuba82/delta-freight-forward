create table if not exists public.leads (
  id uuid primary key,
  reference text unique not null,
  status text not null default 'new',
  "createdAt" timestamptz not null default now(),
  "originPort" text,
  "destinationCountry" text,
  "destinationPort" text,
  "cargoStatus" text,
  equipment text,
  quantity text,
  commodity text,
  "weightKg" text,
  hazardous text,
  "readyDate" text,
  "inlandPickup" text,
  "pickupCity" text,
  notes text,
  "companyName" text,
  "contactName" text,
  email text,
  phone text,
  preferred text,
  lang text,
  "opsNote" text,
  "nextContactAt" text,
  "opsNoteBy" text,
  "opsNoteAt" text
);

alter table public.leads add column if not exists "opsNote" text;
alter table public.leads add column if not exists "nextContactAt" text;
alter table public.leads add column if not exists "opsNoteBy" text;
alter table public.leads add column if not exists "opsNoteAt" text;

alter table public.leads enable row level security;

create table if not exists public.ops_users (
  id uuid primary key,
  username text unique not null,
  "passwordHash" text not null,
  role text not null default 'admin',
  "createdAt" timestamptz not null default now(),
  "createdBy" text
);

alter table public.ops_users add column if not exists role text not null default 'admin';

alter table public.ops_users enable row level security;
