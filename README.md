# phone-apps

Source of truth for Stephen's Home Screen web apps. One folder per app; each Vercel project deploys from its folder.

| Folder | Live (stable domain, the only link to save) | Vercel project |
|---|---|---|
| out-the-door | https://out-the-door-omega.vercel.app | out-the-door |
| poland-lift | https://poland-lift.vercel.app | poland-lift |
| charleston-life | https://charleston-life.vercel.app | charleston-life |
| dads-bedtime-library | https://dads-bedtime-library.vercel.app | dads-bedtime-library |
| bride-workout-plan | https://bride-workout-plan.vercel.app | bride-workout-plan |
| mission-control | https://mission-control-jet-gamma.vercel.app | mission-control |
| katie-command-center | https://katie-command-center.vercel.app (Katie's creator hub; data in Supabase katie_kv behind a passcode) | katie-command-center |
| family-tree | https://family-tree-zeta-murex.vercel.app (private: the page is an empty shell, all data sits in Supabase `family_doc` behind a passcode; never put family names or details in this repo) | family-tree |

Rules: edit files here, commit, push to main; never upload a deploy that isn't in this repo. Never create a new Vercel project or app copy. Verify on the stable domain after every deploy.
How updates work (Dec 5 2026):
- Code (layout, features) lives here. Change it in a chat with this repo attached and push to main. Pushes deploy nothing: Vercel's deploy-on-push is off (each app folder's vercel.json sets git.deploymentEnabled false, Dec 19 2026) because a push used to rebuild all 7 apps and use up Vercel Hobby's 100 deploys a day. After pushing, Claude deploys only the changed app with the Vercel connector: create_deployment, team team_otEJpkgSgMCoWCHsJYNGXcTf, that app's project, target production, gitSource main. Then check the stable domain. The projects have no ignored-build-step command (removed Dec 21 2026: it crashed on shallow clones and caused the failed-build emails); don't add one back. The GitHub Action 'Check apps' (.github/workflows/check-apps.yml, no secrets) runs scripts/check-apps.py on each push that touches an app: every inline script must parse and each theme copy must match shared/theme.css. Run the script yourself before pushing.
- Content that changes (status, to-dos, dates) lives in Supabase, project mazzewarqaggymzjbnll, table `app_content` (one row per app, column `content` jsonb). The app reads it live, so scheduled tasks and any Claude surface update it through the Supabase connector with no push or deploy. Out the Door uses it now.
- Never copy the live site back into this repo, and never keep a second copy of an app as a Claude artifact.
Shared look (Dec 18 2026): every app uses the same white and navy look as Mission Control. The colors and fonts live in `shared/theme.css`. Each app carries a copy between `/*theme:start*/` and `/*theme:end*/`, because each Vercel project only serves its own folder. To change the look: edit `shared/theme.css`, run `python3 scripts/sync-theme.py`, commit, push to main. Each app maps its own color names onto the shared ones right after that block. No web fonts: serif headings and the phone's own sans font. Mission Control is the reference and isn't synced by the script yet. Poland Lift keeps its own original look (Dec 20 2026, his ask) and has no theme markers, so the script skips it; don't add them back.
