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
  lang text
);

alter table public.leads enable row level security;

create table if not exists public.ops_users (
  id uuid primary key,
  username text unique not null,
  "passwordHash" text not null,
  "createdAt" timestamptz not null default now(),
  "createdBy" text
);

alter table public.ops_users enable row level security;
