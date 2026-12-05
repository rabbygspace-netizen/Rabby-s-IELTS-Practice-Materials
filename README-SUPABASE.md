# Shobdo — GitHub Pages + public shared Supabase history + private Gemini key

This build is deliberately **no-login**. There are no Supabase email/password accounts, no OAuth, and no per-device sign-in.

## What the public version does

- Every visitor uses the same public vocabulary history, from any browser, device, or IP address.
- Word lookups automatically save to the shared Supabase table.
- On startup, page return, and every minute while the page is visible, the app refreshes shared words.
- It keeps local browser storage as a fallback/cache.
- History pagination remains **30 words per page**.
- Gemini requests go through a Supabase Edge Function. The Gemini API key is never placed in GitHub files or browser JavaScript.
- The app does not offer public delete controls, so an anonymous visitor cannot delete the shared history using the app.

## Important: this is genuinely public data

Anyone who can open the site can read the shared history and contribute new words. Anonymous visitors can also change a word record (for example its status or lookup metadata) because that is how the shared no-login system works. Do not use this database for private notes or personal information. Public access also means spam or unwanted edits are possible.

The Supabase publishable key in `translator/supabase-config.js` is designed to be used in browser code. Never add a Supabase secret/service-role key or a Gemini API key to this repository.

## Step 1 — create the public database

1. Open the Supabase project SQL Editor: `https://supabase.com/dashboard/project/oonajemjknatwijrmxuz/sql/new`.
2. Paste all of `supabase-schema.sql` and run it once.
3. The SQL is also a migration from the earlier login-based version: it makes the former `user_id` column optional, consolidates old rows into the new public space, and applies anonymous read/insert/update policies.
4. RLS remains enabled. Anonymous visitors can read and contribute only to the `rabby-ielts-public` shared space. Public DELETE permission is revoked.

## Step 2 — set the Gemini secret once (server-side)

The value previously supplied as `gen-lang-client-0483011308` does **not** look like a Gemini API key; it appears to be a project/client identifier. The Gemini API needs an actual API key created in Google AI Studio. See Google's current [Gemini API key setup](https://ai.google.dev/gemini-api/docs/get-started).

1. Create/copy a Gemini API key in Google AI Studio.
2. Store it in the Supabase project as an Edge Function secret named exactly `GEMINI_API_KEY`:
   - Supabase Dashboard → **Edge Functions** → **Secrets** → Add secret.
   - Name: `GEMINI_API_KEY`
   - Value: paste the actual Gemini API key.
3. Do **not** paste that key into `index.html`, `supabase-config.js`, GitHub, or any browser prompt. The Edge Function reads it with `Deno.env.get('GEMINI_API_KEY')`.

Supabase also supports setting secrets with the CLI (`supabase secrets set GEMINI_API_KEY=...`). Secrets are read server-side by Edge Functions; a newly set secret is available without putting it in the frontend.

## Step 3 — deploy the Gemini proxy

The repository includes `supabase/functions/gemini-overview/index.ts` and `supabase/config.toml`.

From the repository root, with Supabase CLI installed:

```bash
supabase login
supabase link --project-ref oonajemjknatwijrmxuz
supabase functions deploy gemini-overview
```

The config sets `verify_jwt = false` because there are no users or sign-ins. The function independently checks that the request contains this project's browser-safe publishable key, applies a basic per-IP request limit, and reads the private Gemini key only from the server environment.

The Edge Function is public by design, so visitors can call the AI feature through the app. A per-instance rate limit helps reduce accidental overuse but is not a full anti-abuse system. Monitor Gemini usage and configure limits/billing controls in Google AI Studio.

## Step 4 — deploy to GitHub Pages

1. Upload the **contents** of this `rabby-ielts` folder to the root of the public GitHub repository. Keep the `translator/` and `supabase/` folders.
2. GitHub → **Settings → Pages** → Deploy from a branch → `main` → `/(root)` → Save.
3. Your home page will be `https://<username>.github.io/<repo>/`; the dictionary is at `.../<repo>/translator/`.

No one needs to enter the Supabase URL, publishable key, Gemini key, email, or password on any device.

## Database status meanings

- `Checking database…` — startup or refresh is in progress.
- `DB Connected (N)` — the app successfully read the shared Supabase table and merged its records.
- `DB Connection Failed` — the real database request failed; check the SQL migration, project URL/key, or network.
- `AI Working (...)` — the secure Gemini proxy generated an answer.
- `AI Server Error` — the Edge Function is not deployed, its secret is missing, or Gemini returned an error.

## Revoke the old Gemini key

The original uploaded HTML had a Gemini key embedded directly in client-side JavaScript. This public build removes it. Because that old key was present in the source file, revoke/delete it in Google AI Studio and use a newly created key only as the `GEMINI_API_KEY` Supabase Edge Function secret.
