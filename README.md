# Rabby's IELTS Practice Materials

Home page (`index.html`) lists every material. The English to Bengali dictionary lives in `translator/`.

```
index.html              <- home page
translator/index.html   <- Shobdo dictionary (opens at /translator/)
```

## Deploy on GitHub Pages
1. Create a repository (for example `ielts`).
2. Upload everything in this folder, keeping the `translator` folder.
3. Settings -> Pages -> Deploy from a branch -> `main` and `/ (root)` -> Save.
4. Live at `https://<your-username>.github.io/ielts/`; the dictionary is at `.../ielts/translator/`.

## Add a new material later
1. Put the new page in its own folder, for example `reading-set-1/index.html`.
2. In `index.html`, copy the line inside `MATERIALS` and change `tag`, `title`, `desc` and `href` (`'reading-set-1/'`).
3. Commit. The site updates in about a minute.
