# IELTS Lab – English to Bengali Vocabulary Tool

A redesigned IELTS-inspired learning website with a dedicated English–Bengali dictionary page.

## Pages
- `index.html` – IELTS Lab learning dashboard
- `translator/index.html` – dictionary, pronunciation, Bengali meanings, parts of speech, verb forms, examples, recent history, study flashcards, and Word/Excel export

## Run
Open `index.html` in a browser or publish the folder with GitHub Pages. Internet access is required for online dictionary/translation APIs and CDN libraries.

## Data note
The current implementation stores vocabulary in the browser's localStorage. It does not yet synchronize words between different users or devices. A shared database such as Supabase must be configured separately for that feature.
