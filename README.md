# Rabby's IELTS Practice Materials

A GitHub Pages-friendly IELTS learning site with the **Shobdo** English → Bengali dictionary.

## What's included

- `index.html` — IELTS-style home page and materials directory.
- `translator/index.html` — dictionary, automatic translation, English pronunciation, Bengali audio, examples, verb forms, personal study history, flashcards, mastery tracking and Word/Excel export.
- `supabase-setup.sql` — optional shared database setup for community-wide lookup history.

## Deploy on GitHub Pages

1. Upload the contents of this folder to the root of your GitHub repository.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. The site will be available at `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`.

## Enable shared history for all visitors (Supabase)

GitHub Pages hosts static files. It does not provide a shared database, so browser `localStorage` alone cannot sync words between different computers or users. The app therefore keeps a personal study list locally and can optionally publish anonymous dictionary entries to Supabase.

1. Create a free project at [Supabase](https://supabase.com/).
2. In the Supabase project, open **SQL Editor → New query**.
3. Copy all the contents of `supabase-setup.sql` into the editor and run it.
4. Open **Project Settings → API** (or **Data API**) and copy the Project URL and the `anon` / publishable public key.
5. Open `translator/index.html` in this repository and find:
   ```js
   const SUPABASE_URL='YOUR_SUPABASE_PROJECT_URL';
   const SUPABASE_ANON_KEY='YOUR_SUPABASE_ANON_KEY';
   ```
6. Replace those two placeholder values with your own project URL and public anon/publishable key. Never put a `service_role` or secret key in this public HTML file.
7. Commit and push the changes to GitHub. After GitHub Pages updates, translate a word and check **Community word history**.

### What gets shared?

The shared table stores the looked-up word, its dictionary/translation data, a lookup count and the latest lookup time. It does **not** store a person's name, email, IP address or account identity. Anyone who can open the site can read the shared word history and export it. Do not use this public shared area for private vocabulary or sensitive text.

### Personal study list vs community history

- **My study list** is saved in the current browser's local storage. It includes status, review count and study progress. It does not automatically follow you to another device.
- **Community word history** is shared across visitors after Supabase is configured. It is a public dictionary history, not a private per-user account.
- Word and Excel exports are available for both lists.

## Important limitations

- Translation and dictionary lookups use third-party public services. Availability, rate limits and translation quality depend on those services.
- English pronunciation audio uses dictionary audio where available; Bengali audio uses Google's online text-to-speech endpoint with a browser speech fallback. Third-party endpoints may change or limit access.
- Verb forms are generated from an irregular-verb list and spelling rules. The current-form label for non-verbs is a practical morphology hint, not a full linguistic parser; ambiguous forms need sentence context.
- This is a static, no-login learning tool. To sync each learner's private study progress between devices, add user authentication and per-user database policies rather than making personal progress public.
