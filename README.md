# blake.exposed

Source for my personal site, [blake.exposed](https://blake.exposed). It's plain static
HTML, with no framework and no build step.

- `public/` is the site. Everything in it is served to the world; nothing else in this
  repo is.
- Hosting: [Cloudflare Pages](https://pages.cloudflare.com), deployed from this repo. A
  push to `main` goes live; other branches get preview deployments.
- Keep secrets, drafts you don't want public, and personal details out of `public/`.
- Secrets scan: [gitleaks](https://github.com/gitleaks/gitleaks) runs on every commit once
  you install the hook with `uvx pre-commit install` (needs
  [uv](https://docs.astral.sh/uv/)). Run it on everything with
  `uvx pre-commit run --all-files`.
