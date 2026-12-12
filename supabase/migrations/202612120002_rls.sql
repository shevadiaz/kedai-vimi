create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

drop policy if exists "profiles_customer_read_own" on public.profiles;
create policy "profiles_customer_read_own"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_no_insert" on public.profiles;
create policy "profiles_no_insert"
  on public.profiles for insert
  to authenticated
  with check (false);

drop policy if exists "profiles_no_update" on public.profiles;
create policy "profiles_no_update"
  on public.profiles for update
  to authenticated
  using (false)
  with check (false);

drop policy if exists "loyalty_cards_read" on public.loyalty_cards;
create policy "loyalty_cards_read"
  on public.loyalty_cards for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "loyalty_cards_no_direct_write" on public.loyalty_cards;
create policy "loyalty_cards_no_direct_write"
  on public.loyalty_cards for insert
  to authenticated
  with check (false);

drop policy if exists "loyalty_cards_no_direct_update" on public.loyalty_cards;
create policy "loyalty_cards_no_direct_update"
  on public.loyalty_cards for update
  to authenticated
  using (false)
  with check (false);

drop policy if exists "loyalty_cards_no_direct_delete" on public.loyalty_cards;
create policy "loyalty_cards_no_direct_delete"
  on public.loyalty_cards for delete
  to authenticated
  using (false);

drop policy if exists "loyalty_logs_read" on public.loyalty_logs;
create policy "loyalty_logs_read"
  on public.loyalty_logs for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "loyalty_logs_no_direct_write" on public.loyalty_logs;
create policy "loyalty_logs_no_direct_write"
  on public.loyalty_logs for insert
  to authenticated
  with check (false);
