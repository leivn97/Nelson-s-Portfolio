# Portfolio site

A static portfolio site built with plain HTML and CSS. No build step, no framework. It is ready for GitHub Pages.

## Files

- `index.html`: Home page. Hero, bulletin board and the case study preview cards.
- `case-studies.html`: Case studies page. Cards between the `cases:start` / `cases:end` comments are generated.
- `case-studies/<name>/`: One folder per case study. `index.md` holds the content, `images/` holds that case study's pictures, and `index.html` is generated (do not edit it).
- `case-studies/_template/`: Copy this folder to start a new case study. Folders starting with `_` are never built.
- `build.js`: Builds the pages and cards from the `index.md` files. Needs Node, no installs.
- `case-study-template.html`: Old placeholder page, still used by the cards that have no folder yet.
- `404.html`: Page shown by GitHub Pages for any missing address.
- `styles.css`: All styles. Change `--accent` at the top to recolor the site.
- `.nojekyll`: Tells GitHub Pages to serve the files as they are.
- `assets/`: Put images, the MP4 and your resume here.

## Editing case studies

1. **Edit text:** open `case-studies/<name>/index.md`. The `---` block at the top holds the title, card line and thumbnail; each `## Heading` below is a section of the page.
2. **Add pictures:** drop files into that case study's `images/` folder (lowercase, no spaces), then reference them in `index.md`, for example `![Home screen](images/home.png) **Home.** Caption.` Set `thumb: images/thumb.jpg` in the top block for the card image. A picture that is not in the folder yet shows the gray placeholder.
3. **Build:** run `node build.js` in this folder. It rewrites each `index.html` and the cards on the home and case studies pages.
4. **Publish:** commit everything, including the generated `index.html` files, since GitHub Pages serves them as they are.

**New case study:** copy `case-studies/_template` to `case-studies/<new-name>`, fill in `index.md`, set `status: published`, and run `node build.js`. Use `status: draft` to hide one. `order` sets card order. Once a case study has a folder, delete its old static card from `index.html` and `case-studies.html`.

## Deploy on GitHub Pages

1. **Create the repo:** make a new GitHub repository. Name it `your-username.github.io` for a user site, or any name for a project site.
2. **Upload the files:** put everything in this folder at the root of the repo, with `index.html` at the top level and not inside a subfolder. Hidden files such as `.nojekyll` must be included.
3. **Turn on Pages:** go to Settings, then Pages. Under Build and deployment, set Source to "Deploy from a branch", pick the `main` branch and the `/ (root)` folder, then Save.
4. **Wait a minute:** your site goes live at `https://your-username.github.io/` (user site) or `https://your-username.github.io/repo-name/` (project site).

## Before you publish

- **404 page:** open `404.html` and set the `<base href>` line. Use `/repo-name/` for a project site, or `/` for a user site or custom domain.
- **Name and links:** replace `[YOUR NAME]`, the LinkedIn address and the email address. Search each file for `your-handle` and `you@email.com`.
- **Resume:** save your PDF as `assets/resume.pdf` so the footer link works.
- **Video:** save your screen recording as `assets/scan-demo.mp4` and a still frame as `assets/scan-demo-poster.jpg`. Keep the MP4 under about 10 MB. GitHub blocks files over 100 MB.
- **Screenshots:** the comments in the HTML show how to swap each gray placeholder for an `<img>`.
- **Page title and description:** edit the `<title>` and `<meta name="description">` in each page for search results and link previews.

## Notes

- All links are relative (no leading slash), so the site works at a project address like `/repo-name/`.
- File names are lowercase with no spaces, because GitHub Pages is case sensitive.
- Fonts (Space Grotesk, Inter, Caveat) load from Google Fonts. Without a connection the site falls back to system fonts.
- Motion respects the "reduce motion" setting on the visitor's device.

## Preview locally

Open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit `http://localhost:8000`.
