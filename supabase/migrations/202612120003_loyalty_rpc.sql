create or replace function public.refresh_expired_loyalty_cards()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  updated_count integer;
begin
  if not public.is_admin() then
    raise exception 'Administrator access required';
  end if;

  update public.loyalty_cards
  set status = 'expired'
  where status in ('active', 'ready')
    and expires_at is not null
    and expires_at < now();

  get diagnostics updated_count = row_count;
  return updated_count;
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

  update public.loyalty_cards
  set status = 'expired'
  where user_id = p_user_id
    and status in ('active', 'ready')
    and expires_at is not null
    and expires_at < now();

  select *
  into selected_card
  from public.loyalty_cards
  where user_id = p_user_id
    and status in ('active', 'ready')
  order by created_at desc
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

create or replace function public.admin_get_member(p_member_code text)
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

  perform public.refresh_expired_loyalty_cards();

  return query
  select p.id, p.name, p.email, p.phone, p.member_code, p.created_at,
         c.id, c.stamps, c.status, c.started_at, c.expires_at
  from public.profiles p
  left join lateral (
    select c2.*
    from public.loyalty_cards c2
    where c2.user_id = p.id
    order by c2.created_at desc
    limit 1
  ) c on true
  where p.role = 'customer'
    and upper(p.member_code) = upper(trim(p_member_code))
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

  perform public.refresh_expired_loyalty_cards();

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
    and status in ('active', 'ready')
  order by created_at desc
  limit 1
  for update;

  if card.id is null then
    insert into public.loyalty_cards(user_id, stamps, status)
    values (member.id, 0, 'active')
    returning * into card;
  end if;

  if card.status != 'active' then
    raise exception 'Stamp sudah penuh. Tukarkan reward dahulu';
  end if;

  new_stamps := card.stamps + p_quantity;
  if new_stamps > 10 then
    raise exception 'Melebihi 10 stamp';
  end if;

  update public.loyalty_cards
  set stamps = new_stamps,
      status = case when new_stamps = 10 then 'ready' else 'active' end,
      started_at = coalesce(started_at, now()),
      expires_at = coalesce(expires_at, now() + interval '3 months')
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

  perform public.refresh_expired_loyalty_cards();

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
  order by created_at desc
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

  insert into public.loyalty_cards(user_id, stamps, status)
  values (member.id, 0, 'active')
  returning * into new_card;

  return jsonb_build_object(
    'redeemed_card_id', card.id,
    'new_card_id', new_card.id,
    'status', 'redeemed'
  );
end;
$$;

revoke all on function public.redeem_loyalty_reward(text) from public;
grant execute on function public.redeem_loyalty_reward(text) to authenticated;
