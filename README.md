# Local VCF

A community contact directory built with Next.js (App Router) + Supabase.

- Members create an account (username + phone + password, no email verification)
- Members add/edit/delete **their own** entry in the directory
- Only the admin can see the full list of members and entries
- `/vcf/[id]` shows public progress (count vs. target) without exposing any entries
- `/admin` — login as **Symoh**, manage users (view/disable/delete), edit or delete any
  entry, maintain "pinned numbers" that are always included in every export, adjust the
  directory title/description/target, and download the full `.vcf` file

## 1. Supabase project

This is already wired up to your **whatsapp-clone** Supabase project
(`youysuduixqbbckwpced`), with these tables created and RLS enabled:

- `profiles` — username, phone, disabled flag (1:1 with Supabase auth users)
- `entries` — each member's own directory entry, RLS-restricted to the owner
- `pinned_numbers` — admin-only, always-included numbers
- `directory_settings` — single-row config (title, description, target contact count)
- `admin_credentials` — bcrypt-hashed admin login, seeded with username `Symoh`

Grab your API keys from **Supabase Dashboard → Project Settings → API** for that project:
- `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
- `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (keep this secret — never expose client-side)

## 2. Environment variables

Copy `.env.example` to `.env.local` and fill in:

```
NEXT_PUBLIC_SUPABASE_URL=https://youysuduixqbbckwpced.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
ADMIN_JWT_SECRET=some-long-random-string
```

## 3. Run locally

```
npm install
npm run dev
```

Visit http://localhost:3000

## 4. Admin login

Go to `/admin` and log in with:
- Username: `Symoh`
- Password: `87dm654ls`

**Change this password** by generating a new bcrypt hash and updating the
`admin_credentials` row in Supabase — don't leave the default in production.

## 5. Deploy

Push this to a GitHub repo and import it into Vercel, adding the same environment
variables from step 2 in the Vercel project settings. No other config needed —
Next.js API routes handle everything server-side.

## Notes on the design

- Members never see each other's entries — RLS restricts `entries` reads to
  `auth.uid() = owner_id`. There is no public/anonymous submission endpoint.
- All admin actions go through server-only API routes that check a signed,
  httpOnly session cookie before using the Supabase **service role** key —
  the service role key is never sent to the browser.
- Passwords are handled by Supabase Auth (bcrypt under the hood). The admin
  password is hashed with `pgcrypto`/bcrypt directly in Postgres.
- Phone numbers are normalized to a leading `+` and validated (7–15 digits)
  before being stored or exported.
