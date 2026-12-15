-- Run this entire file in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.quotation_requests (
 id uuid primary key default gen_random_uuid(),
 client_name text not null,
 email text not null,
 whatsapp text not null,
 service text not null,
 website_type text,
 pages text,
 complexity text,
 domain_needed text not null,
 domain_extension text,
 hosting text not null,
 budget text,
 features text,
 details text not null,
 estimate_amount numeric,
 final_amount numeric,
 deposit_amount numeric,
 manual_review boolean not null default false,
 status text not null default 'pending' check (status in ('pending','approved','rejected','more_info')),
 admin_message text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.quotation_requests enable row level security;
revoke all on public.quotation_requests from anon, authenticated;
grant select, update on public.quotation_requests to authenticated;
drop policy if exists "Only SadeqCreatives admin can view requests" on public.quotation_requests;
create policy "Only SadeqCreatives admin can view requests" on public.quotation_requests for select to authenticated using (lower(coalesce(auth.jwt()->>'email','')) = 'sadeqcreatives@gmail.com');
drop policy if exists "Only SadeqCreatives admin can update requests" on public.quotation_requests;
create policy "Only SadeqCreatives admin can update requests" on public.quotation_requests for update to authenticated using (lower(coalesce(auth.jwt()->>'email','')) = 'sadeqcreatives@gmail.com') with check (lower(coalesce(auth.jwt()->>'email','')) = 'sadeqcreatives@gmail.com');
-- Public visitors cannot read or update submissions. Netlify server functions insert/update using the server-only service role key.
