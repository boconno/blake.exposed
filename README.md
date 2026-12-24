# blake.exposed

Source for my personal site, [blake.exposed](https://blake.exposed). It's plain static
HTML, with no framework and no build step.

- `public/` is the site. Everything in it is served to the world; nothing else in this
  repo is.
  - `index.html`: the home page. `findings/`, `how-it-works/` and `try/` explain the
    [home data platform](https://github.com/boconno/insights) and its findings.
  - `data/findings.json`: the findings the page shows, built by insights' public
    transform (relative values only, at least 14 days old; contract in insights'
    `docs/findings-contract.md`). Until WHOOP joins the platform every question shows
    "waiting". It contains no data, only the questions and their status.
  - `_headers`: security headers for Cloudflare Pages (a content security policy that
    allows only this site's own scripts, plus Google Fonts).
- Local preview: `python3 -m http.server -d public 8000`. Add `?sample` to the findings
  page to render `public/data/findings.sample.json`, synthetic data you can generate from
  insights; it's git-ignored and never deployed.
- Hosting: [Cloudflare Pages](https://pages.cloudflare.com), deployed from this repo. A
  push to `main` goes live; other branches get preview deployments.
- Keep secrets, drafts you don't want public, and personal details out of `public/`.
- Secrets scan: [gitleaks](https://github.com/gitleaks/gitleaks) runs on every commit once
  you install the hook with `uvx pre-commit install` (needs
  [uv](https://docs.astral.sh/uv/)). Run it on everything with
  `uvx pre-commit run --all-files`.
