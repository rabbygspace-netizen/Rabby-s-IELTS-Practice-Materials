# IELTS Lab — English to Bengali Vocabulary Platform

## Project structure

- `index.html` — IELTS Lab homepage
- `translator/index.html` — Shobdo English–Bengali dictionary and vocabulary workspace
- `supabase-config.js` — public Supabase project URL and anon key configuration
- `supabase-setup.sql` — database schema and row-level security policies

## Features in this build

- Modern IELTS-inspired responsive homepage with a quick word lookup form that opens the full dictionary result, plus a redesigned dictionary interface
- English-to-Bengali translation, including the exact searched form
- Multiple dictionary senses grouped by part of speech
- Bengali translations for dictionary definitions and example sentences
- Synonyms and antonyms supplied by the dictionary source
- English audio using dictionary audio files when available, with browser speech synthesis fallback
- Bengali speech synthesis when a Bengali voice is installed in the browser/device
- Verb-form lookup for common irregular verbs and regular suffix patterns
- Current-form label (V1, V2, V3, V-ing, V-s/es) when the root is identified
- Basic adjective comparison, adverb and noun plural morphology hints
- New / Learning / Mastered status, revision cards, and Excel/Word export
- Supabase-backed shared word entries and global search-event history, once configured
- Local browser storage remains as an offline fallback

## Important: enable the shared database

The website cannot connect to a Supabase database until you supply your own project URL and public anon key. No credentials were provided with the repository, so the included config intentionally contains placeholders. The database integration is implemented, but it is **not live until you complete these steps**.

1. Create a project at https://supabase.com.
2. In the Supabase dashboard, open **SQL Editor**, create a query, paste all of `supabase-setup.sql`, and run it.
3. Open **Project Settings → API** (or API Keys).
4. Copy the Project URL and the `anon` / publishable public key.
5. Edit `supabase-config.js`:
   - Replace `https://YOUR_PROJECT_ID.supabase.co` with your Project URL.
   - Replace `YOUR_SUPABASE_ANON_KEY` with the anon/public key.
   - Never put a `service_role` or secret key in a static website.
6. Commit and push the entire repository to GitHub Pages.
7. Open the deployed website and confirm the dictionary shows **“Connected · shared vocabulary and global search history are syncing.”**
8. Test by searching a word on one device, then open the site on another device/network. The shared word list and global search history should appear there too.

## Shared data and privacy

This setup intentionally creates a **public shared vocabulary**: anyone who can access the website can read the saved words and search history. The site does not ask users to sign in and does not store IP addresses. Anyone can change shared mastery status; deleting a saved word removes it for everyone. Do not use this public mode for private notes or personal information.

For private per-user lists, add Supabase Auth and change the RLS policies before deployment.

## Dictionary and grammar limitations

- Definitions, examples, synonyms, antonyms and phonetic audio depend on the free Dictionary API's coverage for each word.
- Bengali translations use an online translation endpoint; internet access is required.
- Grammar identification uses dictionary lookups, an irregular-verb list and morphology rules. It is a learning aid, not a full sentence parser. Words such as `read`, `left`, `better`, or `works` can have more than one grammatical role; a complete sentence is needed to resolve some cases.
- Bengali speech playback depends on whether the user's browser/device has a Bengali speech voice. English dictionary audio is used when the dictionary API supplies an audio file.

## Deploy

This is a static GitHub Pages project. Keep the folder structure exactly as supplied and publish the repository root. Do not upload only the `translator` subfolder.
