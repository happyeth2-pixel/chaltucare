# ChaltuCare

Online doctor consultations for Ethiopia. Patients pick a doctor, book chat, voice or video, pay by Telebirr or bank transfer, and upload a screenshot of the receipt. After staff approve the payment, the patient talks to the doctor in a private consultation room.

**Stack:** Next.js 16 (App Router) · Supabase (Postgres, Auth, Storage, Realtime) · LiveKit (voice/video) · Tailwind CSS 4

---

## 1. Set up (about 30 minutes)

### Supabase
1. Create a project at [supabase.com](https://supabase.com). Choose the region closest to Ethiopia (e.g. Frankfurt).
2. **SQL Editor →** paste all of [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) and run it.
3. **Authentication → URL Configuration:**
   - Site URL: `http://localhost:3000` (change it to your domain when you go live)
   - Redirect URLs: add `http://localhost:3000/auth/callback`, and later `https://YOUR-DOMAIN/auth/callback`
4. **Authentication → Sign In / Providers → Google:** turn it on and paste a Google OAuth client ID and secret ([guide](https://supabase.com/docs/guides/auth/social-login/auth-google)). The Google redirect URI is shown on that screen.
5. **Project Settings → API:** copy the Project URL and the anon/publishable key.

### LiveKit (voice and video)
1. Create a project at [cloud.livekit.io](https://cloud.livekit.io) (the free "Build" plan is enough to start).
2. **Settings → Keys:** create a key. Copy the WebSocket URL, API key and API secret.

### Run it
```bash
cp .env.example .env.local     # then fill in the values
npm install
npm run dev                    # http://localhost:3000
```

### Make yourself admin
Register on the site, then in the Supabase **SQL Editor** run:
```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'YOUR-EMAIL');
```
Then, as admin:
1. **Admin → Payment methods:** add Telebirr / CBE with the account name and number patients should pay to.
2. Have a doctor register and use **Join as a doctor** (in the footer). Check their license, then approve them in **Admin → Doctors**. In the same place you can let a doctor verify payments for their own consultations.
3. The doctor sets prices and weekly hours in **Dashboard → Profile & hours**.

---

## 2. How it works

```
Patient                      Admin (or allowed doctor)          Doctor
───────                      ─────────────────────────          ──────
Book a slot ──► awaiting_payment (slot held 60 min)
Upload receipt + txn ID ──► payment_review ──► Approve ──► confirmed ──► Chat / Join call
                                           └─► Reject (reason) ──► patient resubmits
                                                                   Finish + summary ──► completed
Leave a review ◄─────────────────────────────────────────────────────────────────────┘
```

| Area | Where |
|---|---|
| Database, security rules, business logic | `supabase/migrations/0001_init.sql` |
| Pages | `src/app/` — `patient/`, `doctor/`, `admin/`, `appointments/[id]` (the consultation room), `doctors/` |
| Server actions (forms) | `src/app/actions/` |
| Live chat (Supabase Realtime) | `src/components/consultation/ChatPanel.tsx` |
| Voice and video (LiveKit) | `src/components/consultation/CallPanel.tsx` and `src/app/api/livekit/token/route.ts` |
| Payment upload and review | `src/components/payments/` |

### Security model
- **Row Level Security is on for every table.** Patients see only their own appointments, payments and messages. Doctors see only their own consultations. Doctors' private notes are never visible to patients.
- **Patients can't change state directly.** Booking, paying, approving, cancelling and completing all go through Postgres functions that check who is calling and what state the record is in. A patient can't approve their own payment, double-book a slot, book outside the doctor's hours, or reuse a transaction ID.
- **Roles can't be self-assigned.** New users are always `patient`. Only an admin can approve a doctor or grant payment verification.
- **Storage is private.** Receipts and chat attachments are served only through short-lived signed URLs, to people allowed to see them.
- **The LiveKit secret stays on the server.** Call tokens are issued only to the patient or doctor of a confirmed voice/video appointment, from 15 minutes before the start time.

### Testing the database rules
`supabase/tests/rls_test.sql` contains 40 checks (e.g. "patient can't approve own payment", "other patient can't read messages"). To run them against a scratch Postgres:
```bash
createdb chaltu_test
psql -d chaltu_test -f supabase/tests/supabase_stub.sql   # minimal stand-ins for Supabase's auth/storage
psql -d chaltu_test -f supabase/migrations/0001_init.sql
psql -d chaltu_test -f supabase/tests/rls_test.sql        # every line should say PASS
```

---

## 3. Before real patients use it

- **Hosting:** Vercel's free Hobby plan doesn't allow commercial use, so use Vercel Pro or another host. Supabase Free has no backups and pauses after a week of inactivity, so upgrade to Pro for daily backups.
- **Legal:** the privacy policy and terms pages are drafts (`src/app/privacy`, `src/app/terms`). Have them reviewed. Also check Ministry of Health telemedicine requirements and the Personal Data Protection Proclamation (No. 1321/2024).
- **Email:** Supabase's built-in email sender is rate-limited. Set up custom SMTP (Authentication → Emails) so confirmation emails arrive reliably.
- Test a real call on a slow mobile connection.

## 4. Possible next steps
- Chapa payments (the `payments` table is ready for another method)
- Amharic / Afaan Oromoo interface
- SMS or Telegram notifications
- Prescriptions as PDF
