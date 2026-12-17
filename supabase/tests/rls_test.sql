\set ON_ERROR_STOP on
create function public.t_fail(q text, label text) returns void language plpgsql as $$
begin
  begin execute q; exception when others then raise notice 'PASS (blocked) %: %', label, sqlerrm; return; end;
  raise exception 'FAIL: % was allowed', label;
end $$;
create function public.t_eq(got bigint, want bigint, label text) returns void language plpgsql as $$
begin if got is distinct from want then raise exception 'FAIL: % got % want %', label, got, want; end if;
raise notice 'PASS %', label; end $$;
grant execute on function public.t_fail(text,text), public.t_eq(bigint,bigint,text) to anon, authenticated;

insert into auth.users (id, raw_user_meta_data) values
 ('00000000-0000-0000-0000-00000000000a', '{"full_name":"Admin"}'),
 ('00000000-0000-0000-0000-00000000000d', '{"full_name":"Dr Abebe","phone":"0911","age":"40"}'),
 ('00000000-0000-0000-0000-000000000001', '{"full_name":"Patient P","phone":"0912","age":"abc"}'),
 ('00000000-0000-0000-0000-000000000002', '{"full_name":"Patient Q","role":"admin"}');
update profiles set role='admin' where id='00000000-0000-0000-0000-00000000000a';
select t_eq((select count(*) from profiles where role='admin'), 1, 'metadata role ignored');
select t_eq((select count(*) from profiles where age is null and id='00000000-0000-0000-0000-000000000001'), 1, 'bad age -> null');

-- doctor applies
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000d';
select apply_as_doctor('General Practice','Bio','MD','LIC-1',10);
select t_fail($q$update doctors set can_verify_payments = true where id = auth.uid()$q$, 'doctor grants self verify');
select t_fail($q$update doctors set status = 'approved' where id = auth.uid()$q$, 'doctor self-approves');
select t_fail($q$update profiles set role = 'admin' where id = auth.uid()$q$, 'user self-promotes');
reset role;
set role anon; set request.jwt.claim.sub = '';
select t_eq((select count(*) from doctors), 0, 'pending doctor hidden from public');
reset role;

-- admin approves, adds payment method
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select admin_set_doctor('00000000-0000-0000-0000-00000000000d', 'approved', false);
insert into payment_methods (name, account_name, account_number) values ('Telebirr','ChaltuCare','0911000000');
reset role;
select t_eq((select count(*) from profiles where role='doctor'), 1, 'approval sets doctor role');

set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000d';
insert into doctor_availability (doctor_id, weekday, start_time, end_time)
  select auth.uid(), g, '08:00', '18:00' from generate_series(0,6) g;
update doctors set price_video = 600 where id = auth.uid();
select t_fail($q$insert into payment_methods (name, account_name, account_number) values ('x','x','x')$q$, 'doctor adds payment method');
reset role;

-- patient books tomorrow 10:00 Addis
create temp table ctx as select ((date_trunc('day', now() at time zone 'Africa/Addis_Ababa') + interval '1 day 10 hours') at time zone 'Africa/Addis_Ababa') as slot, null::uuid as appt;
grant all on ctx to authenticated, anon;
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
update ctx set appt = book_appointment('00000000-0000-0000-0000-00000000000d', 'video', (select slot from ctx), 'headache');
select t_eq((select price from appointments where id=(select appt from ctx)), 600, 'price from doctor');
select t_fail($q$update appointments set status='confirmed'$q$, 'patient confirms own appt');
select t_eq((select count(*) from appointments where status='confirmed'), 0, 'direct update had no effect');
select t_fail($q$select book_appointment('00000000-0000-0000-0000-00000000000d','video',now() - interval '1 day','x')$q$, 'book in past');
reset role;

set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000002';
select t_fail(format($q$select book_appointment('00000000-0000-0000-0000-00000000000d','chat',%L,'x')$q$, (select slot from ctx)), 'double booking');
select t_fail(format($q$select book_appointment('00000000-0000-0000-0000-00000000000d','chat',%L,'x')$q$, (select slot + interval '10 minutes' from ctx)), 'off-grid slot');
select t_fail(format($q$select book_appointment('00000000-0000-0000-0000-00000000000d','chat',%L,'x')$q$, (select slot + interval '9 hours' from ctx)), 'after hours (19:00)');
select book_appointment('00000000-0000-0000-0000-00000000000d','chat',(select slot + interval '30 minutes' from ctx),'x');
select t_eq((select count(*) from appointments), 1, 'Q sees only own appointment');
select t_eq((select count(*) from payments), 1, 'Q sees only own payment');
select t_eq((select count(*) from profiles where id='00000000-0000-0000-0000-000000000001'), 0, 'Q cannot see P profile');
select t_fail(format($q$insert into storage.objects (bucket_id, name) values ('receipts', '00000000-0000-0000-0000-000000000001/%s/x.png')$q$, (select appt from ctx)), 'Q uploads into P receipt folder');
select t_fail(format($q$insert into storage.objects (bucket_id, name) values ('receipts', '00000000-0000-0000-0000-000000000002/%s/x.png')$q$, (select appt from ctx)), 'Q uploads receipt for P appointment');
reset role;

-- P pays
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
insert into storage.objects (bucket_id, name) select 'receipts', '00000000-0000-0000-0000-000000000001/' || appt || '/r.png' from ctx;
select t_fail($q$select submit_payment((select appt from ctx), 1, 'TX1', 'someone/else.png')$q$, 'receipt path outside own folder');
select submit_payment((select appt from ctx), 1, 'TX1', '00000000-0000-0000-0000-000000000001/' || (select appt from ctx) || '/r.png');
select t_fail($q$select review_payment((select appt from ctx), true, null)$q$, 'patient approves own payment');
select t_fail($q$insert into messages (appointment_id, sender_id, body) select appt, auth.uid(), 'hi' from ctx$q$, 'chat before approval');
reset role;
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000d';
select t_fail($q$select review_payment((select appt from ctx), true, null)$q$, 'doctor without permission approves');
select t_eq((select count(*) from storage.objects where bucket_id='receipts'), 0, 'doctor w/o permission cannot see receipt');
reset role;
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select t_eq((select count(*) from storage.objects where bucket_id='receipts'), 1, 'admin sees receipt');
select review_payment((select appt from ctx), true, null);
reset role;
select t_eq((select count(*) from appointments where status='confirmed'), 1, 'approved -> confirmed');

-- Q tries to reuse TX1
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000002';
insert into storage.objects (bucket_id, name) select 'receipts', '00000000-0000-0000-0000-000000000002/' || id || '/r.png' from appointments;
select t_fail($q$select submit_payment((select id from appointments), 1, 'tx1', '00000000-0000-0000-0000-000000000002/' || (select id from appointments) || '/r.png')$q$, 'reused transaction ref');
select submit_payment((select id from appointments), 1, null, '00000000-0000-0000-0000-000000000002/' || (select id from appointments) || '/r.png');
select t_eq((select count(*) from payments where status = 'under_review' and transaction_ref is null), 1, 'payment without transaction ID accepted');
select t_fail($q$insert into messages (appointment_id, sender_id, body) select appt, auth.uid(), 'spy' from ctx$q$, 'non-participant chat');
select t_fail($q$select log_call((select appt from ctx), 'room')$q$, 'non-participant joins call');
reset role;

-- consultation
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
insert into messages (appointment_id, sender_id, body) select appt, auth.uid(), 'hello doctor' from ctx;
select t_fail($q$insert into messages (appointment_id, sender_id, body) select appt, '00000000-0000-0000-0000-00000000000d', 'forged' from ctx$q$, 'forged sender');
select log_call((select appt from ctx), 'room');
select t_eq((select count(*) from profiles), 2, 'P sees self + doctor');
reset role;
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000d';
select t_eq((select count(*) from messages), 1, 'doctor sees message');
insert into doctor_notes (appointment_id, doctor_id, note) select appt, auth.uid(), 'private' from ctx;
select complete_appointment((select appt from ctx), 'Rest and fluids');
reset role;
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
select t_eq((select count(*) from doctor_notes), 0, 'patient cannot read doctor notes');
select t_fail($q$insert into messages (appointment_id, sender_id, body) select appt, auth.uid(), 'late' from ctx$q$, 'chat after completion');
insert into reviews (appointment_id, doctor_id, patient_id, rating) select appt, '00000000-0000-0000-0000-00000000000d', auth.uid(), 5 from ctx;
select t_eq((select count(*) from notifications), 2, 'patient got notifications');
select t_fail($q$insert into notifications (user_id, title) values (auth.uid(), 'x')$q$, 'user inserts notification');
select t_fail($q$select notify(auth.uid(), 'x', null)$q$, 'user calls notify()');
reset role;

set role anon; set request.jwt.claim.sub = '';
select t_eq((select count(*) from doctors), 1, 'anon sees approved doctor');
select t_fail($q$select count(*) from appointments$q$, 'anon reads appointments');
select t_eq((select count(*) from taken_slots('00000000-0000-0000-0000-00000000000d', now(), now() + interval '3 days')), 2, 'taken_slots: Q unpaid hold + P completed');

-- social links: admin writes, everyone reads, nobody else writes
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
insert into social_links (platform, url) values ('facebook', 'https://facebook.com/chaltucare');
select t_fail($q$insert into social_links (platform, url) values ('tiktok', 'javascript:alert(1)')$q$, 'non-https social link');
reset role;
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
select t_fail($q$insert into social_links (platform, url) values ('instagram', 'https://evil.example')$q$, 'patient adds social link');
update social_links set url = 'https://evil.example';
reset role;
select t_eq((select count(*) from social_links where url = 'https://facebook.com/chaltucare'), 1, 'patient cannot change social link');
set role anon; set request.jwt.claim.sub = '';
select t_eq((select count(*) from social_links), 1, 'anon reads social links');
reset role;
