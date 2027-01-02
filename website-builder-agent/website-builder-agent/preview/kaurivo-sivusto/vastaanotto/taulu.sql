-- Supabasen taulu kaurivo_demo_requests sellaisena kuin se on (luotu 30.12.2026). Vain funktio kaurivo-demo-request kirjoittaa ja lukee; selaimella ei ole oikeuksia.
create table public.kaurivo_demo_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 5 and 254),
  company text not null check (char_length(company) between 1 and 150),
  industry text check (char_length(industry) <= 100),
  website text check (char_length(website) <= 300),
  services text not null check (char_length(services) between 1 and 5000),
  attempted_at timestamptz, -- käyttämätön; saa poistaa
  emailed_at timestamptz    -- tyhjä = sähköposti ei ole lähtenyt
);
alter table public.kaurivo_demo_requests enable row level security;
revoke all on public.kaurivo_demo_requests from anon, authenticated;
grant select, insert, update on public.kaurivo_demo_requests to service_role;
