# HSK 3.0 Archive — GitHub Pages Static Hosting

This static site indexes and serves all **580 files** (573 MP3 tracks and 7 PDFs, 675.1 MB) from the top-level `HSK 3.0/` directory.

## How builds work
1. `npm run build` runs `scripts/generate-archive.mjs` to scan `HSK 3.0/` and generate `public/data/archive-index.json` + `src/data/archive-index.json`.
2. Vite builds the site with `base: './'` (safe for `https://<user>.github.io/<repo>/` subpaths) and copies/links `HSK 3.0/` into `dist/HSK 3.0/`.
3. `public/.nojekyll` prevents GitHub Pages from ignoring files or directories.
4. `.github/workflows/pages.yml` automatically deploys `dist/` on pushes to `main`.
