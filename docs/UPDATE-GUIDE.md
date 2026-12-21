# Update Guide

## Architecture

Static site, no build step. `index.html` + `assets/` render
`data/projects.json` in the browser; the header shows the stored IST timestamp; greeting uses
`Asia/Kolkata` timezone. GitHub Pages serves the `main` branch root.

```text
data/projects.json ──► assets/app.js ──► project cards
test-packs/*.md    ──► download buttons
env-templates/*    ──► download buttons (key names only)
```

## Updating a project

1. Verify the new percentage against real evidence (tests, CI, live checks).
   100% only when ready for deployment.
2. In `data/projects.json`: `previous` = old `latest`; set new `latest`,
   `status`, `domain`, `pending`. Set `updated_at_ist` to now (IST).
3. Refresh the test pack if setup or flows changed.
4. `python3 scripts/validate.py` must pass.
5. Commit on `develop`, promote to `main` when green, verify the live page.

## Adding a new project

1. Add one object to `projects` in `data/projects.json` (copy an existing
   project and change every field: name, subtitle, latest/previous, status,
   domain, live, repo, pending, needsAction, breakdown with evidence,
   reviewSession/reviewScore, differentiation).
2. Add `test-packs/<name>-local-test-pack.md` and
   `env-templates/<name>.env.example` (key names only, blank values) and
   point `testPack` / `envTemplate` at them.
3. Bump the version in `package.json`, the footer and the cache-bust
   query strings together; set `updated_at_ist` to now (IST).
4. `python3 scripts/validate.py` and `npm run test:browser` must pass —
   counts, filters and summaries derive from the data automatically.
5. Commit on `develop`, promote to `main` when green, verify live.

## Rules

- Only `main` (production) and `develop` branches.
- No real secrets, filled `.env` files, passwords, OTPs or private details —
  this repository is public.
- Env templates: key names only, values always blank.
- Pending items: only what genuinely needs the owner (factual input,
  spending, legal self-approval, client/third-party approval, approval taps).

## UI quality standard (all projects)

Every view must match the selected design image faithfully, with best
responsive desktop/tablet/mobile adaptation derived from it. Include polished
loading states, lazy loading where it helps, smooth purposeful animations,
designed error/empty pages, and perfect logo/icon treatment. Check every
route/view at desktop, tablet and mobile for broken, clipped, overflowing or
unsmooth UI and fix before reporting progress.

## Preview vs production hosting

Frontend previews use GitHub Pages live links where available and are labelled
"Preview live" (not production). Backend/full deployment moves to VPS only
once all projects are 100% deployment-ready; after VPS deployment, frontend
and backend move to the VPS and repositories are made private.

## 92% review gate

Once a project reaches 92% production-ready, run a ChatGPT cloud/Codex review
(model "luna 6 with light" where available) for that repo, one repo at a time.
Evaluate every suggested fix for necessity and quality — never apply blindly —
implement the worthwhile fixes, and iterate until the review approves.
Track this gate per project in the detail evidence.

## 99% definition

Target 99% production-ready per project; remaining 1% is domain/deployment.
Repo conditions are inside the 99%: only main+develop (work on develop),
main protection with required checks, premium README/LICENSE/docs/diagrams,
green CI, no secrets in public repos. 92% gate review happens in a renamed
Codex cloud session per project (luna 6 light where available), given repo +
live link, covering UI/features/code quality; fix valid issues, explain
rejected suggestions, iterate until approved.

## Review score gate

ChatGPT/Codex detailed review must score every project at least 96/100 across
all cases/scenarios, features, UI, engineering, testing, automation,
icons/images quality, and text/wording. Track score + session link per project
in the detail view; iterate valid fixes until score >=96 and approved.
