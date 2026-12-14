-- Gokula Fresh Dairy: email + password accounts (own "users" table, no Supabase Auth).
-- Run once in Supabase > SQL Editor. Safe to re-run: it rebuilds only the users table and
-- the three app_* functions, and never touches households, pauses or deliveries.

create extension if not exists pgcrypto with schema extensions;

drop function if exists app_login(text, text);
drop function if exists app_signup(text, text, uuid);
drop function if exists app_unclaimed_households();
drop table if exists users cascade;

create table users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email)),
  password_hash text not null,                       -- bcrypt hash, never the password itself
  role text not null check (role in ('household','staff','owner')),
  household_id uuid unique references households(id) on delete cascade,
  created_at timestamptz not null default now(),
  check ((role = 'household') = (household_id is not null))
);

-- The app can never read this table: no policies, no grants. It only calls the functions below.
alter table users enable row level security;
revoke all on users from anon, authenticated;

-- Ready-made demo accounts (password for all three: Gokula@2026).
insert into users (email, password_hash, role) values
  ('staff@gokula-demo.com', extensions.crypt('Gokula@2026', extensions.gen_salt('bf', 10)), 'staff'),
  ('owner@gokula-demo.com', extensions.crypt('Gokula@2026', extensions.gen_salt('bf', 10)), 'owner');
insert into users (email, password_hash, role, household_id)
select 'khan@gokula-demo.com', extensions.crypt('Gokula@2026', extensions.gen_salt('bf', 10)), 'household', h.id
from households h where h.name = 'Khan';

-- Sign in: returns one row when the email and password match, no rows otherwise.
create function app_login(p_email text, p_password text)
returns table (user_email text, user_role text, user_household_id uuid)
language sql security definer set search_path = public, extensions as $$
  select u.email, u.role, u.household_id
  from users u
  where u.email = lower(trim(p_email))
    and u.password_hash = crypt(p_password, u.password_hash);
$$;

-- Households that do not have an account yet (fills the Create account dropdown).
create function app_unclaimed_households()
returns table (household_id uuid, household_name text)
language sql security definer set search_path = public, extensions as $$
  select h.id, h.name
  from households h
  where not exists (select 1 from users u where u.household_id = h.id)
  order by h.name;
$$;

-- Create account: households only. Staff and owner accounts are created by the dairy.
create function app_signup(p_email text, p_password text, p_household_id uuid)
returns table (user_email text, user_role text, user_household_id uuid)
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_email text := lower(trim(p_email));
begin
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Enter a valid email address.';
  end if;
  if length(coalesce(p_password, '')) < 6 then
    raise exception 'Password must be at least 6 characters.';
  end if;
  if not exists (select 1 from households h where h.id = p_household_id) then
    raise exception 'Choose your household.';
  end if;
  if exists (select 1 from users u where u.household_id = p_household_id) then
    raise exception 'This household already has an account. Sign in instead.';
  end if;
  if exists (select 1 from users u where u.email = v_email) then
    raise exception 'This email is already registered. Sign in instead.';
  end if;

  insert into users (email, password_hash, role, household_id)
  values (v_email, crypt(p_password, gen_salt('bf', 10)), 'household', p_household_id);

  return query select v_email, 'household'::text, p_household_id;
end;
$$;

revoke all on function app_login(text, text) from public;
revoke all on function app_unclaimed_households() from public;
revoke all on function app_signup(text, text, uuid) from public;
grant execute on function app_login(text, text) to anon, authenticated;
grant execute on function app_unclaimed_households() to anon, authenticated;
grant execute on function app_signup(text, text, uuid) to anon, authenticated;

-- CHECK (run separately). Expect 3 rows, then 1 row, then 0 rows:
--   select email, role from users order by role, email;
--   select * from app_login('khan@gokula-demo.com', 'Gokula@2026');
--   select * from app_login('khan@gokula-demo.com', 'wrong');
