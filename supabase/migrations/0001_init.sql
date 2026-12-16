-- ChaltuCare — initial schema
-- Run in the Supabase SQL editor (or `supabase db push`).
--
-- Design rules:
--   * Every table has Row Level Security on. Nothing is readable unless a policy allows it.
--   * Patients never write appointments/payments directly: state changes go through the
--     SECURITY DEFINER functions at the bottom, which check who is calling and what state
--     the record is in. That keeps "approve my own payment" style attacks impossible.
--   * Times are stored as timestamptz; doctor availability is in Africa/Addis_Ababa local time.

create extension if not exists btree_gist;

-- ─────────────────────────────────────────────────────────────────────────────
-- Types
-- ─────────────────────────────────────────────────────────────────────────────
create type public.user_role          as enum ('patient', 'doctor', 'admin');
create type public.doctor_status      as enum ('pending', 'approved', 'suspended');
create type public.consult_type       as enum ('chat', 'audio', 'video');
create type public.appointment_status as enum (
  'awaiting_payment',  -- booked, no receipt yet (slot held for 60 min)
  'payment_review',    -- receipt uploaded, waiting for a verifier
  'confirmed',         -- payment approved, consultation can happen
  'completed',         -- doctor closed the consultation
  'cancelled'          -- cancelled by patient/admin, or payment rejected and abandoned
);
create type public.payment_status as enum ('pending', 'under_review', 'approved', 'rejected', 'refunded');

-- ─────────────────────────────────────────────────────────────────────────────
-- Tables
-- ─────────────────────────────────────────────────────────────────────────────
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  role        public.user_role not null default 'patient',
  full_name   text not null default '',
  phone       text,
  age         smallint check (age between 0 and 130),
  created_at  timestamptz not null default now()
);

create table public.doctors (
  id                   uuid primary key references public.profiles (id) on delete cascade,
  status               public.doctor_status not null default 'pending',
  specialty            text not null,
  bio                  text not null default '',
  qualifications       text not null default '',
  license_number       text not null default '',
  years_experience     smallint not null default 0 check (years_experience between 0 and 80),
  offers_chat          boolean not null default true,
  offers_audio         boolean not null default true,
  offers_video         boolean not null default true,
  price_chat           integer not null default 300 check (price_chat >= 0),   -- ETB
  price_audio          integer not null default 400 check (price_audio >= 0),
  price_video          integer not null default 500 check (price_video >= 0),
  slot_minutes         smallint not null default 30 check (slot_minutes in (15, 20, 30, 45, 60)),
  is_available         boolean not null default true,   -- doctor's own on/off switch
  can_verify_payments  boolean not null default false,  -- granted by admin only
  created_at           timestamptz not null default now()
);

-- Weekly availability windows, Addis Ababa local time. weekday: 0 = Sunday … 6 = Saturday.
create table public.doctor_availability (
  id          bigint generated always as identity primary key,
  doctor_id   uuid not null references public.doctors (id) on delete cascade,
  weekday     smallint not null check (weekday between 0 and 6),
  start_time  time not null,
  end_time    time not null,
  check (end_time > start_time)
);
create index on public.doctor_availability (doctor_id);

-- Where patients send money (Telebirr, CBE, …). Managed by admins.
create table public.payment_methods (
  id              bigint generated always as identity primary key,
  name            text not null,
  account_name    text not null,
  account_number  text not null,
  instructions    text not null default '',
  is_active       boolean not null default true,
  sort_order      smallint not null default 0
);

create table public.appointments (
  id                uuid primary key default gen_random_uuid(),
  patient_id        uuid not null references public.profiles (id) on delete cascade,
  doctor_id         uuid not null references public.profiles (id) on delete cascade,  -- an approved doctor (checked when booking)
  consult_type      public.consult_type not null,
  scheduled_at      timestamptz not null,
  duration_minutes  smallint not null,
  price             integer not null,
  reason            text not null default '' check (length(reason) <= 1000),
  status            public.appointment_status not null default 'awaiting_payment',
  summary           text,          -- doctor's summary, visible to the patient
  started_at        timestamptz,
  completed_at      timestamptz,
  created_at        timestamptz not null default now()
);
create index on public.appointments (patient_id, scheduled_at desc);
create index on public.appointments (doctor_id, scheduled_at desc);
create index on public.appointments (status);

create table public.payments (
  id                uuid primary key default gen_random_uuid(),
  appointment_id    uuid not null unique references public.appointments (id) on delete cascade,
  amount            integer not null,
  method_id         bigint references public.payment_methods (id),
  transaction_ref   text,
  receipt_path      text,           -- storage path in the private "receipts" bucket
  status            public.payment_status not null default 'pending',
  rejection_reason  text,
  submitted_at      timestamptz,
  reviewed_by       uuid references public.profiles (id),
  reviewed_at       timestamptz,
  created_at        timestamptz not null default now()
);
create index on public.payments (status);
-- The same bank/Telebirr transaction can't be used for two appointments.
create unique index payments_transaction_ref_uniq on public.payments (lower(transaction_ref))
  where transaction_ref is not null and status <> 'rejected';

create table public.messages (
  id               bigint generated always as identity primary key,
  appointment_id   uuid not null references public.appointments (id) on delete cascade,
  sender_id        uuid not null references public.profiles (id) on delete cascade,
  body             text not null default '' check (length(body) <= 4000),
  attachment_path  text,            -- storage path in the private "attachments" bucket
  created_at       timestamptz not null default now(),
  check (length(body) > 0 or attachment_path is not null)
);
create index on public.messages (appointment_id, created_at);

create table public.call_sessions (
  id              bigint generated always as identity primary key,
  appointment_id  uuid not null references public.appointments (id) on delete cascade,
  room_name       text not null,
  started_by      uuid not null references public.profiles (id),
  started_at      timestamptz not null default now()
);
create index on public.call_sessions (appointment_id);

-- Private doctor notes: never visible to the patient.
create table public.doctor_notes (
  id              bigint generated always as identity primary key,
  appointment_id  uuid not null references public.appointments (id) on delete cascade,
  doctor_id       uuid not null references public.doctors (id) on delete cascade,
  note            text not null check (length(note) between 1 and 10000),
  created_at      timestamptz not null default now()
);
create index on public.doctor_notes (appointment_id);

create table public.notifications (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  title       text not null,   -- keep generic: no medical details in notifications
  link        text,
  read_at     timestamptz,
  created_at  timestamptz not null default now()
);
create index on public.notifications (user_id, created_at desc);

create table public.reviews (
  id              bigint generated always as identity primary key,
  appointment_id  uuid not null unique references public.appointments (id) on delete cascade,
  doctor_id       uuid not null references public.doctors (id) on delete cascade,
  patient_id      uuid not null references public.profiles (id) on delete cascade,
  rating          smallint not null check (rating between 1 and 5),
  comment         text not null default '' check (length(comment) <= 1000),
  created_at      timestamptz not null default now()
);
create index on public.reviews (doctor_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- Helper functions (SECURITY DEFINER so policies can use them without recursion)
-- ─────────────────────────────────────────────────────────────────────────────
create or replace function public.my_role() returns public.user_role
language sql stable security definer set search_path = public as $$
  select role from profiles where id = auth.uid()
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role = 'admin' from profiles where id = auth.uid()), false)
$$;

-- Is the current user the patient or the doctor on this appointment?
create or replace function public.is_participant(appt uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from appointments a
    where a.id = appt and auth.uid() in (a.patient_id, a.doctor_id)
  )
$$;

-- May the current user verify the payment of this appointment?
create or replace function public.can_verify(appt uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (
    select 1 from appointments a
    join doctors d on d.id = a.doctor_id
    where a.id = appt and d.id = auth.uid() and d.can_verify_payments and d.status = 'approved'
  )
$$;

-- Do the two users share an appointment? (lets patients/doctors see each other's names)
create or replace function public.shares_appointment(other uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from appointments a
    where (a.patient_id = auth.uid() and a.doctor_id = other)
       or (a.doctor_id = auth.uid() and a.patient_id = other)
  )
$$;

create or replace function public.notify(target uuid, title text, link text) returns void
language sql security definer set search_path = public as $$
  insert into notifications (user_id, title, link) values (target, title, link)
$$;
revoke execute on function public.notify(uuid, text, text) from public, anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────────
-- New user → profile (role is ALWAYS patient; never trust client metadata for role)
-- ─────────────────────────────────────────────────────────────────────────────
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_age int;
begin
  begin
    v_age := nullif(new.raw_user_meta_data ->> 'age', '')::int;
    if v_age not between 0 and 130 then v_age := null; end if;
  exception when others then v_age := null;
  end;
  insert into profiles (id, role, full_name, phone, age)
  values (
    new.id,
    'patient',
    left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''), 120),
    left(nullif(new.raw_user_meta_data ->> 'phone', ''), 30),
    v_age
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─────────────────────────────────────────────────────────────────────────────
-- Row Level Security
-- ─────────────────────────────────────────────────────────────────────────────
alter table public.profiles            enable row level security;
alter table public.doctors             enable row level security;
alter table public.doctor_availability enable row level security;
alter table public.payment_methods     enable row level security;
alter table public.appointments        enable row level security;
alter table public.payments            enable row level security;
alter table public.messages            enable row level security;
alter table public.call_sessions       enable row level security;
alter table public.doctor_notes        enable row level security;
alter table public.notifications       enable row level security;
alter table public.reviews             enable row level security;

-- profiles: yourself, admins, people you have an appointment with, and approved doctors (public).
create policy profiles_select on public.profiles for select using (
  id = auth.uid()
  or public.is_admin()
  or public.shares_appointment(id)
  or exists (select 1 from doctors d where d.id = profiles.id and d.status = 'approved')
);
create policy profiles_update_self on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());
-- Column-level: users may only change these columns (never `role`).
revoke update on public.profiles from anon, authenticated;
grant update (full_name, phone, age) on public.profiles to authenticated;
create policy profiles_admin_update on public.profiles for update using (public.is_admin());

-- doctors: approved ones are public; a doctor sees their own row; admins see all.
create policy doctors_select on public.doctors for select using (
  status = 'approved' or id = auth.uid() or public.is_admin()
);
create policy doctors_update_self on public.doctors for update
  using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.doctors from anon, authenticated;
grant update (specialty, bio, qualifications, years_experience,
              offers_chat, offers_audio, offers_video,
              price_chat, price_audio, price_video, slot_minutes, is_available)
  on public.doctors to authenticated;
-- Admin changes status / can_verify_payments through admin_set_doctor() below.

-- availability: public read; doctors manage their own.
create policy availability_select on public.doctor_availability for select using (true);
create policy availability_write on public.doctor_availability for all
  using (doctor_id = auth.uid()) with check (doctor_id = auth.uid());

-- payment methods: everyone signed in can read active ones; admins manage.
create policy pm_select on public.payment_methods for select using (is_active or public.is_admin());
create policy pm_admin on public.payment_methods for all
  using (public.is_admin()) with check (public.is_admin());

-- appointments: read-only for participants, admins, and payment verifiers. Writes via functions.
create policy appt_select on public.appointments for select using (
  auth.uid() in (patient_id, doctor_id) or public.is_admin()
);

-- payments: patient + doctor of the appointment, admins. Writes via functions.
create policy pay_select on public.payments for select using (
  public.is_participant(appointment_id) or public.is_admin()
);

-- messages: participants only; can send while the consultation is open.
create policy msg_select on public.messages for select using (public.is_participant(appointment_id));
create policy msg_insert on public.messages for insert with check (
  sender_id = auth.uid()
  and exists (
    select 1 from appointments a
    where a.id = appointment_id
      and auth.uid() in (a.patient_id, a.doctor_id)
      and a.status = 'confirmed'
  )
);

create policy calls_select on public.call_sessions for select using (public.is_participant(appointment_id));

-- doctor notes: the doctor who wrote them (and admins). Never the patient.
create policy notes_select on public.doctor_notes for select using (doctor_id = auth.uid() or public.is_admin());
create policy notes_insert on public.doctor_notes for insert with check (
  doctor_id = auth.uid()
  and exists (select 1 from appointments a where a.id = appointment_id and a.doctor_id = auth.uid())
);

-- notifications: own only; may mark as read.
create policy notif_select on public.notifications for select using (user_id = auth.uid());
create policy notif_update on public.notifications for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke update on public.notifications from anon, authenticated;
grant update (read_at) on public.notifications to authenticated;

-- reviews: public read; patient reviews own completed appointment once.
create policy reviews_select on public.reviews for select using (true);
create policy reviews_insert on public.reviews for insert with check (
  patient_id = auth.uid()
  and exists (
    select 1 from appointments a
    where a.id = appointment_id and a.patient_id = auth.uid()
      and a.doctor_id = reviews.doctor_id and a.status = 'completed'
  )
);

-- ─────────────────────────────────────────────────────────────────────────────
-- Business logic functions
-- ─────────────────────────────────────────────────────────────────────────────

-- An appointment holds its slot unless cancelled, or unpaid for more than 60 minutes.
create or replace function public.slot_is_held(a public.appointments) returns boolean
language sql stable as $$
  select a.status in ('payment_review', 'confirmed', 'completed')
      or (a.status = 'awaiting_payment' and a.created_at > now() - interval '60 minutes')
$$;

-- Taken slot start times for a doctor in a range (no patient info leaked).
create or replace function public.taken_slots(p_doctor uuid, p_from timestamptz, p_to timestamptz)
returns setof timestamptz
language sql stable security definer set search_path = public as $$
  select a.scheduled_at from appointments a
  where a.doctor_id = p_doctor
    and a.scheduled_at >= p_from and a.scheduled_at < p_to
    and public.slot_is_held(a)
$$;

create or replace function public.apply_as_doctor(
  p_specialty text, p_bio text, p_qualifications text, p_license text, p_years int
) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  if coalesce(trim(p_specialty), '') = '' then raise exception 'Specialty is required'; end if;
  if coalesce(trim(p_license), '') = '' then raise exception 'License number is required'; end if;
  insert into doctors (id, specialty, bio, qualifications, license_number, years_experience)
  values (auth.uid(), left(p_specialty, 100), left(coalesce(p_bio, ''), 2000),
          left(coalesce(p_qualifications, ''), 2000), left(p_license, 60), greatest(0, least(coalesce(p_years, 0), 80)))
  on conflict (id) do update
    set specialty = excluded.specialty, bio = excluded.bio, qualifications = excluded.qualifications,
        license_number = excluded.license_number, years_experience = excluded.years_experience
    where doctors.status = 'pending';
  perform notify(p.id, 'New doctor application to review', '/admin/doctors')
    from profiles p where p.role = 'admin';
end $$;

create or replace function public.admin_set_doctor(
  p_doctor uuid, p_status public.doctor_status, p_can_verify boolean
) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Not allowed'; end if;
  update doctors set status = p_status, can_verify_payments = p_can_verify where id = p_doctor;
  if not found then raise exception 'Doctor not found'; end if;
  -- Role follows approval. Never demote an admin.
  update profiles set role = case when p_status = 'approved' then 'doctor'::user_role else 'patient'::user_role end
   where id = p_doctor and role <> 'admin';
  if p_status = 'approved' then
    perform notify(p_doctor, 'Your doctor profile has been approved', '/doctor');
  end if;
end $$;

create or replace function public.book_appointment(
  p_doctor uuid, p_type public.consult_type, p_at timestamptz, p_reason text
) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  d       doctors%rowtype;
  v_local timestamp;
  v_price int;
  v_offers boolean;
  v_id    uuid;
begin
  if auth.uid() is null then raise exception 'Please sign in first'; end if;
  if auth.uid() = p_doctor then raise exception 'You cannot book yourself'; end if;

  select * into d from doctors where id = p_doctor and status = 'approved' and is_available;
  if not found then raise exception 'This doctor is not taking bookings right now'; end if;

  v_price := case p_type when 'chat' then d.price_chat when 'audio' then d.price_audio else d.price_video end;
  v_offers := case p_type when 'chat' then d.offers_chat when 'audio' then d.offers_audio else d.offers_video end;
  if not v_offers then
    raise exception 'This doctor does not offer % consultations', p_type;
  end if;

  if p_at < now() + interval '15 minutes' then raise exception 'Please choose a later time'; end if;
  if p_at > now() + interval '60 days' then raise exception 'You can book up to 60 days ahead'; end if;

  -- Must fall inside one of the doctor's weekly windows (Addis Ababa time) and on the slot grid.
  v_local := p_at at time zone 'Africa/Addis_Ababa';
  if not exists (
    select 1 from doctor_availability w
    where w.doctor_id = p_doctor
      and w.weekday = extract(dow from v_local)
      and v_local::time >= w.start_time
      and extract(epoch from v_local::time) + d.slot_minutes * 60 <= extract(epoch from w.end_time)
      and (extract(epoch from (v_local::time - w.start_time))::int / 60) % d.slot_minutes = 0
  ) then
    raise exception 'That time is outside the doctor''s working hours';
  end if;

  -- Serialize bookings per doctor so two patients can't grab the same slot.
  perform pg_advisory_xact_lock(hashtext(p_doctor::text));
  if exists (
    select 1 from appointments a
    where a.doctor_id = p_doctor and public.slot_is_held(a)
      and a.scheduled_at < p_at + make_interval(mins => d.slot_minutes)
      and a.scheduled_at + make_interval(mins => a.duration_minutes) > p_at
  ) then
    raise exception 'Sorry, that time was just taken. Please pick another.';
  end if;

  insert into appointments (patient_id, doctor_id, consult_type, scheduled_at, duration_minutes, price, reason)
  values (auth.uid(), p_doctor, p_type, p_at, d.slot_minutes, v_price, left(coalesce(p_reason, ''), 1000))
  returning id into v_id;

  insert into payments (appointment_id, amount) values (v_id, v_price);
  return v_id;
end $$;

-- Patient submits payment proof (also used to resubmit after a rejection).
create or replace function public.submit_payment(
  p_appointment uuid, p_method bigint, p_reference text, p_receipt_path text
) returns void
language plpgsql security definer set search_path = public as $$
declare
  a appointments%rowtype;
  v_verifier uuid;
begin
  select * into a from appointments where id = p_appointment for update;
  if not found or a.patient_id <> auth.uid() then raise exception 'Appointment not found'; end if;
  if a.status not in ('awaiting_payment', 'payment_review') then
    raise exception 'This appointment is not waiting for payment';
  end if;
  if a.status = 'awaiting_payment' and not public.slot_is_held(a) then
    raise exception 'This booking expired. Please book the time again.';
  end if;
  if not exists (select 1 from payment_methods where id = p_method and is_active) then
    raise exception 'Choose a payment method';
  end if;
  if coalesce(trim(p_reference), '') = '' then raise exception 'Enter the transaction reference'; end if;
  -- Receipt must live in the patient's own folder for this appointment.
  if p_receipt_path is null or p_receipt_path not like auth.uid()::text || '/' || p_appointment::text || '/%' then
    raise exception 'Upload the payment screenshot';
  end if;

  update payments set
    method_id = p_method, transaction_ref = left(trim(p_reference), 100), receipt_path = p_receipt_path,
    status = 'under_review', rejection_reason = null, submitted_at = now(),
    reviewed_by = null, reviewed_at = null
  where appointment_id = p_appointment and status in ('pending', 'rejected', 'under_review');
  if not found then raise exception 'This payment can no longer be changed'; end if;

  update appointments set status = 'payment_review' where id = p_appointment;

  perform notify(p.id, 'A payment is waiting for review', '/admin/payments')
    from profiles p where p.role = 'admin';
  select d.id into v_verifier from doctors d where d.id = a.doctor_id and d.can_verify_payments;
  if v_verifier is not null then
    perform notify(v_verifier, 'A payment is waiting for review', '/doctor/payments');
  end if;
exception
  when unique_violation then raise exception 'This transaction reference has already been used';
end $$;

create or replace function public.review_payment(p_appointment uuid, p_approve boolean, p_reason text)
returns void
language plpgsql security definer set search_path = public as $$
declare
  a appointments%rowtype;
begin
  if not public.can_verify(p_appointment) then raise exception 'Not allowed'; end if;
  select * into a from appointments where id = p_appointment for update;
  if a.status <> 'payment_review' then raise exception 'This payment is not under review'; end if;

  if p_approve then
    update payments set status = 'approved', reviewed_by = auth.uid(), reviewed_at = now(), rejection_reason = null
     where appointment_id = p_appointment;
    update appointments set status = 'confirmed' where id = p_appointment;
    perform notify(a.patient_id, 'Your payment was approved — your consultation is confirmed', '/appointments/' || a.id);
    perform notify(a.doctor_id, 'New confirmed consultation', '/appointments/' || a.id);
  else
    if coalesce(trim(p_reason), '') = '' then raise exception 'Give a reason for rejecting'; end if;
    update payments set status = 'rejected', reviewed_by = auth.uid(), reviewed_at = now(),
                        rejection_reason = left(trim(p_reason), 500)
     where appointment_id = p_appointment;
    -- Keep the slot held so the patient can resubmit; reset the 60-minute clock.
    update appointments set status = 'awaiting_payment', created_at = now() where id = p_appointment;
    perform notify(a.patient_id, 'There is a problem with your payment', '/appointments/' || a.id);
  end if;
end $$;

create or replace function public.cancel_appointment(p_appointment uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  a appointments%rowtype;
begin
  select * into a from appointments where id = p_appointment for update;
  if not found then raise exception 'Appointment not found'; end if;
  if public.is_admin() then
    if a.status in ('completed', 'cancelled') then raise exception 'Cannot cancel this appointment'; end if;
  elsif a.patient_id = auth.uid() then
    -- Patients may only cancel before paying is approved; afterwards an admin handles refunds.
    if a.status not in ('awaiting_payment', 'payment_review') then
      raise exception 'Contact support to cancel a confirmed consultation';
    end if;
  else
    raise exception 'Not allowed';
  end if;
  update appointments set status = 'cancelled' where id = p_appointment;
  update payments set status = case when status = 'approved' then 'refunded'::payment_status else status end
   where appointment_id = p_appointment;
  perform notify(case when auth.uid() = a.patient_id then a.doctor_id else a.patient_id end,
                 'A consultation was cancelled', '/appointments/' || a.id);
end $$;

create or replace function public.complete_appointment(p_appointment uuid, p_summary text) returns void
language plpgsql security definer set search_path = public as $$
declare
  a appointments%rowtype;
begin
  select * into a from appointments where id = p_appointment for update;
  if not found or a.doctor_id <> auth.uid() then raise exception 'Not allowed'; end if;
  if a.status <> 'confirmed' then raise exception 'Only confirmed consultations can be completed'; end if;
  update appointments
     set status = 'completed', completed_at = now(), summary = nullif(left(trim(coalesce(p_summary, '')), 5000), '')
   where id = p_appointment;
  perform notify(a.patient_id, 'Your consultation is complete', '/appointments/' || a.id);
end $$;

-- Called (as the signed-in user) when a participant joins the audio/video room. Logs the call.
create or replace function public.log_call(p_appointment uuid, p_room text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (
    select 1 from appointments a
    where a.id = p_appointment and auth.uid() in (a.patient_id, a.doctor_id) and a.status = 'confirmed'
  ) then
    raise exception 'Not allowed';
  end if;
  insert into call_sessions (appointment_id, room_name, started_by)
  select p_appointment, p_room, auth.uid()
  where not exists (
    select 1 from call_sessions c
    where c.appointment_id = p_appointment and c.started_at > now() - interval '5 minutes'
  );
  update appointments set started_at = coalesce(started_at, now()) where id = p_appointment;
end $$;

-- Public doctor rating summary.
create or replace view public.doctor_ratings with (security_invoker = true) as
  select doctor_id, round(avg(rating)::numeric, 1) as avg_rating, count(*)::int as review_count
  from public.reviews group by doctor_id;

-- Lock down the action functions: signed-in users only (each also checks who is calling).
-- The small helpers used inside policies stay callable by everyone; they return false for anon.
do $$
declare f text;
begin
  foreach f in array array[
    'public.apply_as_doctor(text, text, text, text, int)',
    'public.admin_set_doctor(uuid, public.doctor_status, boolean)',
    'public.book_appointment(uuid, public.consult_type, timestamptz, text)',
    'public.submit_payment(uuid, bigint, text, text)',
    'public.review_payment(uuid, boolean, text)',
    'public.cancel_appointment(uuid)',
    'public.complete_appointment(uuid, text)',
    'public.log_call(uuid, text)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;

-- ─────────────────────────────────────────────────────────────────────────────
-- Storage: private buckets. Paths:
--   receipts/<patient_id>/<appointment_id>/<file>
--   attachments/<appointment_id>/<file>
-- ─────────────────────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('receipts',    'receipts',    false, 5242880,  array['image/jpeg', 'image/png', 'image/webp']),
  ('attachments', 'attachments', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do nothing;

create or replace function public.try_uuid(t text) returns uuid
language plpgsql immutable as $$
begin
  return t::uuid;
exception when others then
  return null;
end $$;

create policy receipts_insert on storage.objects for insert to authenticated with check (
  bucket_id = 'receipts'
  and (storage.foldername(name))[1] = auth.uid()::text
  and exists (
    select 1 from public.appointments a
    where a.id = public.try_uuid((storage.foldername(name))[2])
      and a.patient_id = auth.uid()
      and a.status in ('awaiting_payment', 'payment_review')
  )
);
create policy receipts_select on storage.objects for select to authenticated using (
  bucket_id = 'receipts'
  and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.can_verify(public.try_uuid((storage.foldername(name))[2]))
  )
);

create policy attachments_insert on storage.objects for insert to authenticated with check (
  bucket_id = 'attachments'
  and exists (
    select 1 from public.appointments a
    where a.id = public.try_uuid((storage.foldername(name))[1])
      and auth.uid() in (a.patient_id, a.doctor_id)
      and a.status = 'confirmed'
  )
);
create policy attachments_select on storage.objects for select to authenticated using (
  bucket_id = 'attachments'
  and public.is_participant(public.try_uuid((storage.foldername(name))[1]))
);

-- ─────────────────────────────────────────────────────────────────────────────
-- Realtime: stream new chat messages and notifications (RLS still applies).
-- ─────────────────────────────────────────────────────────────────────────────
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.notifications;
