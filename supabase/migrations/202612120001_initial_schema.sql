create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null unique,
  phone text,
  member_code text not null unique,
  role text not null default 'customer'
    constraint profiles_role_check check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

create table public.loyalty_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  stamps integer not null default 0
    constraint loyalty_cards_stamps_check check (stamps >= 0 and stamps <= 10),
  status text not null default 'active'
    constraint loyalty_cards_status_check check (status in ('active', 'ready', 'redeemed', 'expired')),
  started_at timestamptz,
  expires_at timestamptz,
  redeemed_at timestamptz,
  created_at timestamptz not null default now()
);

create index loyalty_cards_user_status_idx
  on public.loyalty_cards(user_id, status, created_at desc);
create unique index loyalty_cards_one_open_card_per_user_idx
  on public.loyalty_cards(user_id)
  where status in ('active', 'ready');

create table public.loyalty_logs (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references public.loyalty_cards(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  admin_id uuid references public.profiles(id),
  type text not null
    constraint loyalty_logs_type_check check (type in ('stamp', 'redeem')),
  quantity integer not null default 0
    constraint loyalty_logs_quantity_check check (quantity >= 0),
  created_at timestamptz not null default now()
);

create index loyalty_logs_user_created_idx
  on public.loyalty_logs(user_id, created_at desc);
create index loyalty_logs_created_idx
  on public.loyalty_logs(created_at desc);

create or replace function public.generate_member_code()
returns text
language plpgsql
volatile
as $$
declare
  candidate text;
begin
  loop
    candidate := 'VIMI-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
    if not exists (select 1 from public.profiles where member_code = candidate) then
      return candidate;
    end if;
  end loop;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  user_name text;
  user_phone text;
  new_member_code text;
begin
  user_name := coalesce(nullif(trim(new.raw_user_meta_data->>'name'), ''), split_part(new.email, '@', 1));
  user_phone := nullif(trim(new.raw_user_meta_data->>'phone'), '');
  new_member_code := public.generate_member_code();

  insert into public.profiles(id, name, email, phone, member_code, role)
  values (new.id, user_name, lower(new.email), user_phone, new_member_code, 'customer');

  insert into public.loyalty_cards(user_id, stamps, status)
  values (new.id, 0, 'active');

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.loyalty_cards enable row level security;
alter table public.loyalty_logs enable row level security;
