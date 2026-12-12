begin;

drop index if exists public.loyalty_cards_one_open_card_per_user_idx;
alter table public.loyalty_cards
  drop constraint if exists loyalty_cards_status_check;

update public.loyalty_cards card
set status = 'redeemed',
    redeemed_at = coalesce(card.redeemed_at, redemptions.redeemed_at)
from (
  select card_id, min(created_at) as redeemed_at
  from public.loyalty_logs
  where type = 'redeem'
  group by card_id
) redemptions
where card.id = redemptions.card_id
  and card.status = 'expired';

do $$
declare
  member_row record;
  source_card_ids uuid[];
  source_card_count integer;
  total_stamps integer;
  first_stamp_at timestamptz;
  full_rewards integer;
  remaining_stamps integer;
  reward_number integer;
begin
  for member_row in
    select distinct card.user_id
    from public.loyalty_cards card
    where card.status = 'expired'
      and card.redeemed_at is null
      and not exists (
        select 1
        from public.loyalty_logs log
        where log.card_id = card.id
          and log.type = 'redeem'
      )
  loop
    select array_agg(card.id order by card.created_at desc),
           coalesce(sum(card.stamps), 0)::integer,
           min(coalesce(card.started_at, card.created_at))
    into source_card_ids, total_stamps, first_stamp_at
    from public.loyalty_cards card
    where card.user_id = member_row.user_id
      and card.status in ('active', 'ready', 'expired')
      and card.redeemed_at is null
      and not exists (
        select 1
        from public.loyalty_logs log
        where log.card_id = card.id
          and log.type = 'redeem'
      );

    if source_card_ids is null then
      continue;
    end if;

    source_card_count := cardinality(source_card_ids);
    if source_card_count = 1 then
      update public.loyalty_cards
      set status = case when total_stamps = 10 then 'ready' else 'active' end,
          expires_at = null
      where id = source_card_ids[1];
      continue;
    end if;

    update public.loyalty_cards
    set status = 'merged',
        expires_at = null
    where id = any(source_card_ids);

    full_rewards := total_stamps / 10;
    remaining_stamps := total_stamps % 10;

    for reward_number in 1..full_rewards loop
      insert into public.loyalty_cards(user_id, stamps, status, started_at)
      values (member_row.user_id, 10, 'ready', first_stamp_at);
    end loop;

    if remaining_stamps > 0 or full_rewards = 0 then
      insert into public.loyalty_cards(user_id, stamps, status, started_at)
      values (member_row.user_id, remaining_stamps, 'active', first_stamp_at);
    end if;
  end loop;
end;
$$;

update public.loyalty_cards
set expires_at = null
where status in ('active', 'ready');

alter table public.loyalty_cards
  add constraint loyalty_cards_status_check
  check (status in ('active', 'ready', 'redeemed', 'merged'));

create unique index loyalty_cards_one_active_card_per_user_idx
  on public.loyalty_cards(user_id)
  where status = 'active';

create or replace function public.refresh_expired_loyalty_cards()
returns integer
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Administrator access required';
  end if;

  return 0;
end;
$$;

revoke all on function public.refresh_expired_loyalty_cards() from public;
grant execute on function public.refresh_expired_loyalty_cards() to authenticated;

create or replace function public.ensure_current_card(p_user_id uuid)
returns public.loyalty_cards
language plpgsql
security definer
set search_path = public
as $$
declare
  selected_card public.loyalty_cards;
begin
  if auth.uid() is null
    or (not public.is_admin() and p_user_id is distinct from auth.uid()) then
    raise exception 'Not authorized';
  end if;

  perform 1
  from public.profiles
  where id = p_user_id
  for update;

  if not found then
    raise exception 'Member profile not found';
  end if;

  select *
  into selected_card
  from public.loyalty_cards
  where user_id = p_user_id
    and status in ('active', 'ready')
  order by case when status = 'ready' then 0 else 1 end,
           created_at desc
  limit 1
  for update;

  if selected_card.id is null then
    insert into public.loyalty_cards(user_id, stamps, status)
    values (p_user_id, 0, 'active')
    returning * into selected_card;
  end if;

  return selected_card;
end;
$$;

revoke all on function public.ensure_current_card(uuid) from public;
grant execute on function public.ensure_current_card(uuid) to authenticated;

drop function if exists public.admin_get_member(text);
create function public.admin_get_member(p_member_code text)
returns table (
  id uuid,
  name text,
  email text,
  phone text,
  member_code text,
  created_at timestamptz,
  card_id uuid,
  stamps integer,
  status text,
  started_at timestamptz,
  expires_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Administrator access required';
  end if;

  return query
  select profile.id, profile.name, profile.email, profile.phone,
         profile.member_code, profile.created_at,
         card.id, card.stamps, card.status, card.started_at, card.expires_at
  from public.profiles profile
  left join lateral (
    select candidate.*
    from public.loyalty_cards candidate
    where candidate.user_id = profile.id
      and candidate.status in ('active', 'ready', 'redeemed')
    order by case candidate.status
               when 'ready' then 0
               when 'active' then 1
               else 2
             end,
             candidate.created_at desc
    limit 1
  ) card on true
  where profile.role = 'customer'
    and upper(profile.member_code) = upper(trim(p_member_code))
  limit 1;
end;
$$;

revoke all on function public.admin_get_member(text) from public;
grant execute on function public.admin_get_member(text) to authenticated;

create or replace function public.add_loyalty_stamp(p_member_code text, p_quantity integer)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  member public.profiles%rowtype;
  card public.loyalty_cards%rowtype;
  new_stamps integer;
begin
  if not public.is_admin() then
    raise exception 'Administrator access required';
  end if;
  if p_quantity is null or p_quantity < 1 or p_quantity > 10 then
    raise exception 'Jumlah stamp harus antara 1 sampai 10';
  end if;

  select *
  into member
  from public.profiles
  where role = 'customer'
    and upper(member_code) = upper(trim(p_member_code))
  for update;

  if member.id is null then
    raise exception 'Member tidak ditemukan';
  end if;

  if exists (
    select 1
    from public.loyalty_cards
    where user_id = member.id
      and status = 'ready'
  ) then
    raise exception 'Tukarkan reward yang tersedia terlebih dahulu';
  end if;

  select *
  into card
  from public.loyalty_cards
  where user_id = member.id
    and status = 'active'
  order by created_at desc
  limit 1
  for update;

  if card.id is null then
    insert into public.loyalty_cards(user_id, stamps, status)
    values (member.id, 0, 'active')
    returning * into card;
  end if;

  new_stamps := card.stamps + p_quantity;
  if new_stamps > 10 then
    raise exception 'Melebihi 10 stamp';
  end if;

  update public.loyalty_cards
  set stamps = new_stamps,
      status = case when new_stamps = 10 then 'ready' else 'active' end,
      started_at = coalesce(started_at, now()),
      expires_at = null
  where id = card.id;

  insert into public.loyalty_logs(card_id, user_id, admin_id, type, quantity)
  values (card.id, member.id, auth.uid(), 'stamp', p_quantity);

  return jsonb_build_object(
    'card_id', card.id,
    'stamps', new_stamps,
    'status', case when new_stamps = 10 then 'ready' else 'active' end
  );
end;
$$;

revoke all on function public.add_loyalty_stamp(text, integer) from public;
grant execute on function public.add_loyalty_stamp(text, integer) to authenticated;

create or replace function public.redeem_loyalty_reward(p_member_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  member public.profiles%rowtype;
  card public.loyalty_cards%rowtype;
  new_card public.loyalty_cards%rowtype;
begin
  if not public.is_admin() then
    raise exception 'Administrator access required';
  end if;

  select *
  into member
  from public.profiles
  where role = 'customer'
    and upper(member_code) = upper(trim(p_member_code))
  for update;

  if member.id is null then
    raise exception 'Member tidak ditemukan';
  end if;

  select *
  into card
  from public.loyalty_cards
  where user_id = member.id
    and status = 'ready'
  order by created_at asc
  limit 1
  for update;

  if card.id is null or card.stamps != 10 then
    raise exception 'Reward belum tersedia';
  end if;

  update public.loyalty_cards
  set status = 'redeemed',
      redeemed_at = now()
  where id = card.id;

  insert into public.loyalty_logs(card_id, user_id, admin_id, type, quantity)
  values (card.id, member.id, auth.uid(), 'redeem', 0);

  select *
  into new_card
  from public.loyalty_cards
  where user_id = member.id
    and status = 'active'
  order by created_at desc
  limit 1
  for update;

  if new_card.id is null then
    insert into public.loyalty_cards(user_id, stamps, status)
    values (member.id, 0, 'active')
    returning * into new_card;
  end if;

  return jsonb_build_object(
    'redeemed_card_id', card.id,
    'new_card_id', new_card.id,
    'status', 'redeemed'
  );
end;
$$;

revoke all on function public.redeem_loyalty_reward(text) from public;
grant execute on function public.redeem_loyalty_reward(text) to authenticated;

commit;
