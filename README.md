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

Rules: edit files here, commit, push to main; never upload a deploy that isn't in this repo. Never create a new Vercel project or app copy. Verify on the stable domain after every deploy.
How updates work (Dec 5 2026):
- Code (layout, features) lives here. Change it in a chat with this repo attached and push to main. Vercel is NOT connected to this repo by Git (checked Dec 17 2026: no Vercel status on any commit), so a push alone deploys nothing. After pushing, deploy that main commit with Vercel create_deployment (team team_otEJpkgSgMCoWCHsJYNGXcTf, target production, gitSource github stephenyoung40c-boop/phone-apps ref main + the commit sha), then check the stable domain. No build step.
- Content that changes (status, to-dos, dates) lives in Supabase, project mazzewarqaggymzjbnll, table `app_content` (one row per app, column `content` jsonb). The app reads it live, so scheduled tasks and any Claude surface update it through the Supabase connector with no push or deploy. Out the Door uses it now.
- Never copy the live site back into this repo, and never keep a second copy of an app as a Claude artifact.
