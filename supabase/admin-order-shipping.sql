-- Run once in Supabase SQL Editor. For session-based access, the admin
-- must have profiles.is_admin = true. ADMIN_EMAILS alone is server-only.
begin;

alter table public.orders
  add column if not exists customer_email text,
  add column if not exists customer_phone text,
  add column if not exists shipping_address jsonb,
  add column if not exists payment_method text,
  add column if not exists payment_transaction_id text;

-- Profile policies must not recursively query profiles under the same RLS rules.
create or replace function public.chill_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and is_admin is true);
$$;

-- User profile edits must never grant administrative access.
create or replace function public.guard_admin_flag()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated') and
     ((tg_op = 'INSERT' and new.is_admin is true) or
      (tg_op = 'UPDATE' and new.is_admin is distinct from old.is_admin)) then
    raise exception 'Admin flag requires privileged access';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_admin_flag on public.profiles;
create trigger guard_admin_flag before insert or update on public.profiles
for each row execute function public.guard_admin_flag();

drop policy if exists "Admins can view all profiles" on public.profiles;
create policy "Admins can view all profiles" on public.profiles
for select to authenticated using (public.chill_admin());
drop policy if exists "Admins can update all profiles" on public.profiles;
create policy "Admins can update all profiles" on public.profiles
for update to authenticated using (public.chill_admin());

drop policy if exists "Admin order dashboard" on public.orders;
create policy "Admin order dashboard" on public.orders
for select to authenticated using (public.chill_admin());

drop policy if exists "Admin order details" on public.order_items;
create policy "Admin order details" on public.order_items
for select to authenticated using (public.chill_admin());

drop policy if exists "Admins can ship orders" on public.orders;
create policy "Admins can ship orders" on public.orders
for update to authenticated using (
  public.chill_admin() and (
    (payment_method = 'cod' and status in ('pending','confirmed','processing')) or
    (payment_method = 'online' and payment_transaction_id is not null and status in ('confirmed','processing'))
  )
) with check (public.chill_admin() and status = 'shipped');

commit;
