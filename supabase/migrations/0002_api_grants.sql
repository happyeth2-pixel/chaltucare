-- ChaltuCare — table privileges for the Supabase Data API.
--
-- Newer Supabase projects don't give `anon` / `authenticated` access to new tables
-- by default. These grants say which kind of operation each role may *attempt*.
-- Row Level Security (0001_init.sql) still decides which rows they can touch.

grant usage on schema public to anon, authenticated;

-- Public (signed-out) visitors: doctor directory, open slots, reviews.
grant select on public.doctors, public.profiles, public.doctor_availability,
                public.reviews, public.doctor_ratings
  to anon;

-- Signed-in users: read everything RLS allows.
grant select on all tables in schema public to authenticated;

-- Direct writes that RLS policies allow (everything else goes through functions).
grant insert          on public.messages            to authenticated;
grant insert          on public.doctor_notes        to authenticated;
grant insert          on public.reviews             to authenticated;
grant insert, update, delete on public.doctor_availability to authenticated;
grant insert, update, delete on public.payment_methods     to authenticated;  -- admins only, by RLS
-- Column-limited updates (profiles, doctors, notifications) are granted in 0001_init.sql.

grant usage on all sequences in schema public to authenticated;
