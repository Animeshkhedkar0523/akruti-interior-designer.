# SETUP — Connecting Supabase & Deploying Akruti CMS

## 1. Create a Supabase Project
1. Sign in to [supabase.com](https://supabase.com) and create a new project (region: **Mumbai / ap-south-1** recommended for Surat).
2. Copy **Project URL** and **anon public key** from **Settings → API**.
3. Copy **service_role key** strictly for local seeding (never expose it to the browser!).

## 2. Configure `.env`
Copy `.env.example` to `.env` and fill:
```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
SUPABASE_PROJECT_REF=YOUR_PROJECT_REF
```

## 3. Run the SQL Migration
Run `/supabase/migrations/20261220000001_init_cms.sql` in the **Supabase SQL Editor** (or via CLI: `supabase db push`).
This creates all 22 tables, Row Level Security policies, locked-review integrity trigger, `private.get_my_role()` helper, and `media` / `published` Storage buckets.

## 4. Deploy Edge Functions & Secrets
```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase secrets set DEPLOY_HOOK_URL=https://api.vercel.com/v1/integrations/deploy/...
# Optional email notifications for leads:
supabase secrets set RESEND_API_KEY=re_...
supabase secrets set LEADS_NOTIFY_EMAIL=owner@yourdomain.com

supabase functions deploy publish
supabase functions deploy submit-lead
supabase functions deploy scheduled-publish
```

## 5. Seed Initial Content & First Owner Account
1. In **Supabase → Authentication → Users**, invite/create Mrs. Divya Patel's account. The first user automatically receives role `owner`.
2. Run locally:
   ```bash
   npm run cms:seed
   ```
   This uploads all 10 real Google Business photos, hero plates, locked Google reviews verbatim, core pages, and defaults.

## 6. Build & Deploy (Vercel / Netlify)
Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in your hosting dashboard, and set the build command to:
```bash
npm run cms:pull && npm run build
```
Output directory: `dist`.

When the owner clicks **Publish** inside `/admin`, the `publish` Edge Function saves an immutable snapshot to `published/site.json` and triggers your deploy hook so the live site rebuilds with zero runtime fetches!
