-- ChaltuCare — calls can start any time while a consultation is confirmed, and ring the other person.
--
-- Every "Join call" logs a call_sessions row. That row is streamed over Realtime
-- (RLS: only the patient and doctor of the appointment receive it), and the other
-- participant's browser shows an incoming-call screen.

create or replace function public.log_call(p_appointment uuid, p_room text) returns void
language plpgsql security definer set search_path = public as $$
declare
  a appointments%rowtype;
begin
  select * into a from appointments
  where id = p_appointment and auth.uid() in (patient_id, doctor_id) and status = 'confirmed';
  if not found then raise exception 'Not allowed'; end if;

  insert into call_sessions (appointment_id, room_name, started_by) values (p_appointment, p_room, auth.uid());
  update appointments set started_at = coalesce(started_at, now()) where id = p_appointment;

  -- Also leave a notification, in case they aren't on the site right now.
  perform notify(
    case when auth.uid() = a.patient_id then a.doctor_id else a.patient_id end,
    case when a.consult_type = 'video' then 'Missed or incoming video call' else 'Missed or incoming voice call' end,
    '/appointments/' || a.id
  );
end $$;

revoke execute on function public.log_call(uuid, text) from public, anon;
grant execute on function public.log_call(uuid, text) to authenticated;

alter publication supabase_realtime add table public.call_sessions;
