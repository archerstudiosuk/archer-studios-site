-- Bookings for one-to-one sessions and group courses.
create extension if not exists btree_gist;

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  class_slug text not null,
  cohort_id text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'cancelled', 'expired', 'refunded')),
  customer_name text not null,
  customer_email text not null,
  customer_phone text,
  notes text,
  amount_pence integer not null,
  stripe_session_id text unique,
  stripe_payment_intent text,
  hold_expires_at timestamptz,
  created_at timestamptz not null default now(),
  confirmed_at timestamptz,
  check (ends_at > starts_at)
);

-- One teacher: no two live private bookings may overlap.
alter table public.bookings
  add constraint bookings_no_overlap
  exclude using gist (tstzrange(starts_at, ends_at) with &&)
  where (cohort_id is null and status in ('pending', 'confirmed'));

create index bookings_cohort_idx on public.bookings (cohort_id) where cohort_id is not null;
create index bookings_starts_idx on public.bookings (starts_at);

-- Time the studio is closed (holidays, gigs, other work).
create table public.blackouts (
  id uuid primary key default gen_random_uuid(),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  reason text,
  check (ends_at > starts_at)
);

alter table public.bookings enable row level security;
alter table public.blackouts enable row level security;
-- No public policies: only the server (service role) reads and writes.

create or replace function public.expire_stale_holds() returns void
language sql security definer set search_path = public as $$
  update bookings set status = 'expired'
  where status = 'pending' and hold_expires_at < now();
$$;

-- Hold a private slot. Raises 'slot_taken' if it overlaps anything live.
create or replace function public.reserve_slot(
  p_class_slug text, p_starts timestamptz, p_ends timestamptz,
  p_name text, p_email text, p_phone text, p_notes text,
  p_amount integer, p_hold_minutes integer default 30
) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  perform expire_stale_holds();
  if exists (select 1 from blackouts where tstzrange(starts_at, ends_at) && tstzrange(p_starts, p_ends)) then
    raise exception 'slot_taken';
  end if;
  insert into bookings (class_slug, starts_at, ends_at, customer_name, customer_email,
    customer_phone, notes, amount_pence, hold_expires_at)
  values (p_class_slug, p_starts, p_ends, p_name, p_email, p_phone, p_notes, p_amount,
    now() + make_interval(mins => p_hold_minutes))
  returning id into v_id;
  return v_id;
exception when exclusion_violation then
  raise exception 'slot_taken';
end $$;

-- Hold a seat on a course cohort. Raises 'cohort_full' at capacity.
create or replace function public.reserve_seat(
  p_class_slug text, p_cohort text, p_capacity integer,
  p_starts timestamptz, p_ends timestamptz,
  p_name text, p_email text, p_phone text, p_notes text,
  p_amount integer, p_hold_minutes integer default 30
) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_taken integer;
begin
  perform pg_advisory_xact_lock(hashtext('cohort:' || p_cohort));
  perform expire_stale_holds();
  select count(*) into v_taken from bookings
    where cohort_id = p_cohort and status in ('pending', 'confirmed');
  if v_taken >= p_capacity then
    raise exception 'cohort_full';
  end if;
  insert into bookings (class_slug, cohort_id, starts_at, ends_at, customer_name,
    customer_email, customer_phone, notes, amount_pence, hold_expires_at)
  values (p_class_slug, p_cohort, p_starts, p_ends, p_name, p_email, p_phone, p_notes,
    p_amount, now() + make_interval(mins => p_hold_minutes))
  returning id into v_id;
  return v_id;
end $$;

revoke all on function public.reserve_slot from public, anon, authenticated;
revoke all on function public.reserve_seat from public, anon, authenticated;
revoke all on function public.expire_stale_holds from public, anon, authenticated;
