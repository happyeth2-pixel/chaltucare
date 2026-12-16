-- ChaltuCare — the transaction ID on a payment is optional.
-- The screenshot is still required. If an ID is given, it still can't be reused.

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
  -- Receipt must live in the patient's own folder for this appointment.
  if p_receipt_path is null or p_receipt_path not like auth.uid()::text || '/' || p_appointment::text || '/%' then
    raise exception 'Upload the payment screenshot';
  end if;

  update payments set
    method_id = p_method, transaction_ref = nullif(left(trim(coalesce(p_reference, '')), 100), ''), receipt_path = p_receipt_path,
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
