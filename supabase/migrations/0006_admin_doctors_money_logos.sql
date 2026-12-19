-- 0006: doctors with full admin access, dollar exchange rate, payment-method logos and currency.

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. A doctor can be given full admin access (granted by an admin only).
-- ─────────────────────────────────────────────────────────────────────────────
alter table public.doctors add column if not exists has_admin_access boolean not null default false;
-- Not added to the column grant for authenticated users, so a doctor can never set it themselves.

-- Admins are users with role 'admin' OR approved doctors with admin access.
-- Every policy and function that calls is_admin() follows automatically.
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((
    select p.role = 'admin'
        or (p.role = 'doctor' and exists (
              select 1 from doctors d where d.id = p.id and d.status = 'approved' and d.has_admin_access))
    from profiles p where p.id = auth.uid()
  ), false)
$$;

drop function if exists public.admin_set_doctor(uuid, public.doctor_status, boolean);
create or replace function public.admin_set_doctor(
  p_doctor uuid, p_status public.doctor_status, p_can_verify boolean, p_admin_access boolean default false
) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Not allowed'; end if;
  -- A doctor with admin access must not lock themselves out by accident.
  if p_doctor = auth.uid() and (select role from profiles where id = auth.uid()) <> 'admin' then
    if p_status <> 'approved' or not p_admin_access then
      raise exception 'You cannot remove your own access';
    end if;
  end if;
  update doctors set status = p_status, can_verify_payments = p_can_verify, has_admin_access = p_admin_access
   where id = p_doctor;
  if not found then raise exception 'Doctor not found'; end if;
  -- Role follows approval. Never demote an admin.
  update profiles set role = case when p_status = 'approved' then 'doctor'::user_role else 'patient'::user_role end
   where id = p_doctor and role <> 'admin';
  if p_status = 'approved' then
    perform notify(p_doctor, 'Your doctor profile has been approved', '/doctor');
  end if;
end $$;
revoke execute on function public.admin_set_doctor(uuid, public.doctor_status, boolean, boolean) from public, anon;
grant execute on function public.admin_set_doctor(uuid, public.doctor_status, boolean, boolean) to authenticated;

-- ─────────────────────────────────────────────────────────────────────────────
-- 2. Site settings: one row. usd_rate = how many Birr one US dollar costs.
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.site_settings (
  id          boolean primary key default true check (id),
  usd_rate    numeric(10, 2) check (usd_rate is null or (usd_rate > 0 and usd_rate < 100000)),
  updated_at  timestamptz not null default now(),
  updated_by  uuid references public.profiles (id) on delete set null
);
insert into public.site_settings (id, usd_rate) values (true, 200) on conflict (id) do nothing;
alter table public.site_settings enable row level security;
create policy settings_select on public.site_settings for select using (true);
create policy settings_admin_update on public.site_settings for update
  using (public.is_admin()) with check (public.is_admin());
grant select on public.site_settings to anon, authenticated;
grant update (usd_rate, updated_at, updated_by) on public.site_settings to authenticated;

-- ─────────────────────────────────────────────────────────────────────────────
-- 3. Payment methods: a logo and the currency patients send (Birr or US dollars).
-- ─────────────────────────────────────────────────────────────────────────────
alter table public.payment_methods
  add column if not exists logo_path text check (logo_path is null or logo_path ~ '^payment-logos/[A-Za-z0-9._-]+$'),
  add column if not exists currency text not null default 'ETB' check (currency in ('ETB', 'USD'));

-- Public bucket for logos (anyone can view; only admins upload, change or remove).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('public-assets', 'public-assets', true, 1048576, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do nothing;

create policy assets_admin_insert on storage.objects for insert to authenticated with check (
  bucket_id = 'public-assets' and (storage.foldername(name))[1] = 'payment-logos' and public.is_admin()
);
create policy assets_admin_update on storage.objects for update to authenticated using (
  bucket_id = 'public-assets' and public.is_admin()
) with check (
  bucket_id = 'public-assets' and (storage.foldername(name))[1] = 'payment-logos' and public.is_admin()
);
create policy assets_admin_delete on storage.objects for delete to authenticated using (
  bucket_id = 'public-assets' and public.is_admin()
);
