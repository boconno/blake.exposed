# blake.exposed

A personal site: static files, no build step.

- `public/` is the site. Everything in it is served to the world; nothing else in this
  repo is.
- Hosting: Cloudflare Pages, deployed from this repo. A push to `main` goes live; other
  branches get preview deployments.
- Keep secrets, drafts you don't want public, and personal details out of `public/`.
