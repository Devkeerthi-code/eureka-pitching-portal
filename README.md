# Eureka! Pitching — Event Portal

Event portal for **Eureka! Pitching**, 24 August 2026, RVCE — CS CRB 303.
Built with Next.js (App Router) + TypeScript, Supabase (Postgres, Auth, Storage), deployed to Vercel.

See `PLAN.md`, `AGENTS.md`, and `UI.md` in the repo root for the full product/implementation/design spec this app was built against.

## 1. Local setup

```bash
npm install
cp .env.example .env.local   # then fill in the values below
npm run dev
```

## 2. Supabase project setup (one-time, manual)

1. Create a new Supabase project.
2. In the SQL editor, run `supabase/migrations/0001_init.sql`.
3. Create a **private** Storage bucket named `certificates`
   (Storage → New bucket → uncheck "Public bucket").
4. In Authentication → Providers, ensure Email (OTP/magic link) is enabled and
   Email confirmations / magic link is configured. Disable any other providers
   you don't want (e.g. password sign-up), since this app never presents one.
5. In Authentication → URL Configuration, add your site URL and
   `<site-url>/auth/callback` as an allowed redirect URL.
6. Copy your Project URL, anon key, and service_role key into `.env.local`
   (see `.env.example`). **Never** put the service_role key in a
   `NEXT_PUBLIC_*` variable or client-side code.
7. Provision the four organiser accounts:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... \
     npx tsx scripts/seed-organisers.ts organiser1@example.com organiser2@example.com ...
   ```

   This sends each an invite email (magic link) and marks their profile as `role='organiser'`.

## 3. Logos

- `public/logos/ecell-rvce-logo.png` — official Entrepreneurship Cell, R.V. College of Engineering logo (host org).
- `public/logos/nec-logo.png` — official E-Cell IIT Bombay "National Entrepreneurship Challenge 2026" (NEC) logo.
- `public/logos/ecell-rvce-logo-dark-bg.png` — dark-background variant of the E-Cell RVCE logo, kept for reference; not currently used since the app is light-background throughout.

Both light-background logos have had their white background trimmed to transparent and been cropped to their content bounding box — no redrawing, recolouring, or distortion, per UI.md/AGENTS.md.

## 4. CSV import

Export the Google Sheets form responses as CSV and import from `/admin/import`
once signed in as an organiser. The importer:

- validates required fields (team/startup name, leader name, email, team size 1–7),
- previews what will be created before writing anything,
- skips (does not duplicate) rows whose leader email already has a team,
- generates unique Team IDs (`EUREKA26-T001`, `T002`, …),
- creates a Supabase Auth user + participant profile per new team leader.

## 5. Commands

```bash
npm run typecheck   # tsc --noEmit
npm run lint         # next lint
npm test             # vitest run
npm run build        # production build
```

All four currently pass against this codebase (verified during development; re-verify after any change).

## 6. Deploying to Vercel

1. Push this repo to GitHub/GitLab/Bitbucket.
2. Import it into Vercel.
3. Set the environment variables from `.env.example` in the Vercel project
   settings (Production + Preview): `NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`,
   `NEXT_PUBLIC_SITE_URL` (your production URL), `CERTIFICATES_BUCKET`.
4. Deploy. Update the Supabase Auth redirect URL allow-list with the
   production URL's `/auth/callback`.

## 7. Security model, in one paragraph

RLS is enabled on every table. Participants can read only their own team
row (via `profiles.team_id`), only *published* results, and only their own
team's *published* certificate rows — never another team's. Certificate
files live in a private Storage bucket; participants never get direct
bucket access — every download goes through `/api/certificates/download`,
which re-checks ownership and publication server-side before minting a
60-second signed URL. All organiser-only writes (`teams`, `results`,
`certificates`, CSV import) are enforced both by RLS policies
(`public.is_organiser()`) and by an explicit `requireOrganiser()` check in
every API route — frontend route hiding is not relied on anywhere.
