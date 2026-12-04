# Rabby's IELTS / Shobdo — Supabase Cloud Sync

## What this update does
- Saves looked-up words to Supabase and loads them on another device after sign-in.
- Uses Supabase Auth + Row Level Security. Each account can access only its own words.
- Keeps the existing History pagination: **30 words per page**, with numbered page buttons (1, 2, 3, 4, 5 …).
- Keeps local browser storage as a cache/fallback.

## 1. Create the Supabase project
1. Create a project at https://supabase.com/dashboard.
2. In Project Settings → API, copy the Project URL and the anon/publishable key.
3. In Authentication → Providers, make sure Email is enabled.
4. In Authentication → Users, create your user with email/password. Use the same account on every device.
5. Open SQL Editor → New query, paste all of `supabase-schema.sql`, and run it.

## 2. Connect the website
1. Open the deployed website and click **Cloud DB**.
2. Enter the Supabase Project URL, anon/publishable key, your Supabase account email and password.
3. Keep the same Sync space label on every device (default: `rabby-ielts-2026`).
4. Click **Save & Sync Now**. Repeat on your phone/PC using the same Supabase account.

You can optionally copy `translator/supabase-config.example.js` to
`translator/supabase-config.js` and replace its placeholders with the Project URL
and anon/publishable key. Do not commit any password or service_role key.

## 3. Deploy to GitHub Pages
Upload the contents of the `rabby-ielts` folder to your repository, preserving
the `translator` directory and the SQL file. If you use the optional config file,
put it beside `translator/index.html` and name it `supabase-config.js`.

## Important notes
- This project is a static website; it cannot keep a secret database key. The SQL
  enables RLS and requires a signed-in Supabase user. Never use the `service_role`
  key in browser code.
- Your previous HTML contained a Gemini API key directly in JavaScript. It has
  been removed from this revised copy. Revoke/rotate that old key in Google AI
  Studio / Google Cloud and enter your own key through the app's AI Key option.
- Existing words on a device are uploaded when you connect and run the first sync.
  Connect each device once while it still has its local words, so they merge into
  the same cloud account.
- Translator history already uses 30 items per page and numbered pagination.
- This version uses email/password sign-in. Account registration is done from the
  Supabase Dashboard (Authentication → Users); there is no public sign-up form.
