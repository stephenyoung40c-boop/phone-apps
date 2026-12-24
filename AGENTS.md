# AGENTS.md: phone-apps

Before any work here, read Stephen's shared context: `AGENTS.md` in the private repo `stephenyoung40c-boop/ai-context` (who he is, how he wants AI to work, every app and decision). If you can't open it, ask him for access instead of guessing.

## Rules for this repo
- One folder per app; each Vercel project serves only its folder. The version on his Home Screen is the only one to update. Never make a new app, site, Vercel project or copy of an app, and never a Claude artifact copy.
- Auto-deploy is off. Push to `main`, then deploy only the changed app's Vercel project (production, from `main`) and open the live URL to confirm. No side-branch or trial deploys.
- Data that changes (status, to-dos, dates, logs, plans) lives in Supabase project `mazzewarqaggymzjbnll` (`app_content`, `lift_kv`, `katie_kv`, `mc_items`/`mc_timeline`), not in code.
- Free plans only. No secrets in code; keys live in Vercel env vars or Supabase secrets.
- Existing apps move to the shared white-and-navy look (his ask, 2026-12-21: more modern, like america.gov and Apple). Poland Lift and Katie HQ keep their own look. Use `shared/theme.css` via `scripts/sync-theme.py`. Run `python3 scripts/check-apps.py` before pushing.
- Before changing an app, read what applies: `docs/PRODUCT.md` (who it's for and what it must keep doing), `docs/DESIGN.md` (look and feel), `docs/SECURITY.md` (public repo, private data).
- Testing: follow `.claude/skills/check-app/SKILL.md` for the changed app. In short: run `check-apps.py` once, look at the changed screen once at phone width, deploy once, check the live URL once with that app's taps. Don't re-run passing checks or test the other apps. Check more only for data or schema changes and bugs that are hard to reproduce.
- Change only what was asked; list other ideas at the end. Whatever isn't mentioned stays as it was.
- App list and URLs: README.md.

## After you change something
Update the matching file in `ai-context` in the same session (`context/projects.md` for apps, URLs, tables and status; `context/decisions.md` for decisions he makes), so every other AI stays in sync.
