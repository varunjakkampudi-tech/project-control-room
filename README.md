# Project Control Room

One clear view of every project: previous vs latest completion, status,
GitHub repository, live site, domain status, what is pending from the owner,
a downloadable local test pack, and an environment template.

**100% means ready for deployment** — all phases complete, production-ready
wording, cleanup done. Percentages are deployment-readiness checkpoints and
are reverified at every update.

![Project Control Room dashboard](docs/dashboard.png)

## Live site

https://varunjakkampudi-tech.github.io/project-control-room/

GitHub Pages from the `main` branch (root). The header shows the stored IST
last-updated timestamp (Asia/Kolkata) from `data/projects.json` — never a
live timer. Latest shown per project is overall deployment readiness;
internal percentages and review scores live in each detail view.

## Architecture

```mermaid
flowchart LR
  D[data/projects.json] --> A[assets/app.js]
  A --> C[Project cards + detail views]
  A --> B[Business & operations]
  T[test-packs/*.md] --> C
  E[env-templates/*.env.example] --> C
  V[scripts/validate.py + Playwright tests] --> CI[CI on develop and main]
  CI --> P[GitHub Pages from main]
```

## Testing

```bash
python3 scripts/validate.py   # data, links, env templates, secret patterns, derived labels, version parity
npm run test:browser          # Playwright: 7 widths, nav state, filters, dialog, disclosure, deep links
```

## How to update

1. Edit `data/projects.json` — set `previous` to the old `latest`, then the
   new `latest`, status, domain and pending items. Update `updated_at_ist`.
2. Add or refresh the project's file in `test-packs/` and `env-templates/`.
3. Run validation: `python3 scripts/validate.py`
4. Commit to `develop`; promote to `main` when green. Only `main` and
   `develop` branches exist; deploy from `main`.

## Local test packs

Every project card has a **Download test pack** button. Run the pack on your
own machine and report the result before calling anything good or working as
expected.

## Environment templates — read this

Templates in `env-templates/` contain **key names only, never real secrets**.
Copy a template to `.env` on your machine, fill values locally, and never
commit a filled `.env` to GitHub — not even to a private repository.

## Structure

```text
index.html            Dashboard (clean white / ink / indigo)
assets/               Styles and script (last-updated display, rendering)
data/projects.json    Single source of truth for all project data
test-packs/           Downloadable local test pack per project
env-templates/        Key-name-only environment templates
docs/                 Update guide, checklist and screenshots
tests/                Browser-driven responsive and behaviour tests
scripts/validate.py   Data + link + secret-pattern validation
```

## Licence

Proprietary — all rights reserved. See [LICENSE](LICENSE).
