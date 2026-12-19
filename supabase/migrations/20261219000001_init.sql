-- =====================================================================
-- Thủ Khoa Gọi Tên Tôi — Giai đoạn 1: hồ sơ, mã mời, quyền admin
-- Chạy toàn bộ tệp này trong Supabase → SQL Editor (một lần).
-- =====================================================================

-- ---------- Study day (authoritative rule: day starts at 01:00 VN) ----------
create or replace function public.study_day(ts timestamptz default now())
returns date
language sql
immutable
as $$
  select ((ts at time zone 'Asia/Ho_Chi_Minh') - interval '1 hour')::date;
$$;

-- ---------- Profiles ----------
create table if not exists public.profiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  display_name    text not null default '',
  avatar_url      text,
  cohort          text,                         -- khoá / năm nhập học, ví dụ "QH2023"
  major           text,
  program_credits int  not null default 136 check (program_credits between 1 and 400),
  target_cgpa     numeric(3, 2) check (target_cgpa between 0 and 4),
  daily_goal      int  not null default 20 check (daily_goal between 1 and 500),
  active_subjects text[] not null default '{}',
  role            text not null default 'student' check (role in ('student', 'admin')),
  onboarded       boolean not null default false,
  share_streak    boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
for each row execute function public.touch_updated_at();

-- ---------- Invite codes ----------
create table if not exists public.invite_codes (
  code        text primary key check (code ~ '^[A-Z0-9-]{4,32}$'),
  note        text,
  max_uses    int  not null default 1 check (max_uses >= 1),
  used_count  int  not null default 0,
  expires_at  timestamptz,
  revoked     boolean not null default false,
  created_by  uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now()
);

create table if not exists public.invite_redemptions (
  code        text not null references public.invite_codes (code) on delete cascade,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  redeemed_at timestamptz not null default now(),
  primary key (code, user_id)
);

-- ---------- Helpers ----------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- True while nobody has registered yet: the very first account becomes admin
-- and needs no invite code.
create or replace function public.signup_requires_invite()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles);
$$;

-- Lets the sign-up form validate a code before submitting. Reveals only a boolean.
create or replace function public.check_invite_code(p_code text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.invite_codes
    where code = upper(trim(p_code))
      and not revoked
      and used_count < max_uses
      and (expires_at is null or expires_at > now())
  );
$$;

-- ---------- New user: enforce invite code, create profile ----------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code  text := upper(trim(coalesce(new.raw_user_meta_data ->> 'invite_code', '')));
  v_first boolean := not exists (select 1 from public.profiles);
  v_ok    boolean;
begin
  if not v_first then
    update public.invite_codes
       set used_count = used_count + 1
     where code = v_code
       and not revoked
       and used_count < max_uses
       and (expires_at is null or expires_at > now())
    returning true into v_ok;

    if v_ok is not true then
      raise exception 'INVALID_INVITE_CODE';
    end if;
  end if;

  insert into public.profiles (id, display_name, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), split_part(new.email, '@', 1)),
    case when v_first then 'admin' else 'student' end
  );

  if not v_first then
    insert into public.invite_redemptions (code, user_id) values (v_code, new.id);
  end if;

  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------- App settings (admin-tunable JSON) ----------
create table if not exists public.app_settings (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------- Row Level Security ----------
alter table public.profiles            enable row level security;
alter table public.invite_codes        enable row level security;
alter table public.invite_redemptions  enable row level security;
alter table public.app_settings        enable row level security;

drop policy if exists "profiles: read own or admin" on public.profiles;
create policy "profiles: read own or admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "profiles: admin update" on public.profiles;
create policy "profiles: admin update" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());

-- Students may edit only these columns; role stays admin-only.
revoke update on public.profiles from authenticated;
grant update (display_name, avatar_url, cohort, major, program_credits, target_cgpa,
              daily_goal, active_subjects, onboarded, share_streak)
  on public.profiles to authenticated;

drop policy if exists "invites: admin all" on public.invite_codes;
create policy "invites: admin all" on public.invite_codes
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "redemptions: admin read" on public.invite_redemptions;
create policy "redemptions: admin read" on public.invite_redemptions
  for select using (public.is_admin());

drop policy if exists "settings: read all signed-in" on public.app_settings;
create policy "settings: read all signed-in" on public.app_settings
  for select using (auth.uid() is not null);

drop policy if exists "settings: admin write" on public.app_settings;
create policy "settings: admin write" on public.app_settings
  for all using (public.is_admin()) with check (public.is_admin());

grant execute on function public.check_invite_code(text)  to anon, authenticated;
grant execute on function public.signup_requires_invite() to anon, authenticated;
grant execute on function public.is_admin()               to authenticated;
grant execute on function public.study_day(timestamptz)   to anon, authenticated;

-- Admin-only: change another user's role.
create or replace function public.admin_set_role(p_user uuid, p_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'FORBIDDEN';
  end if;
  if p_role not in ('student', 'admin') then
    raise exception 'INVALID_ROLE';
  end if;
  update public.profiles set role = p_role where id = p_user;
end $$;

grant execute on function public.admin_set_role(uuid, text) to authenticated;
