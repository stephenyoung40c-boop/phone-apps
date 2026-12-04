# phone-apps

Source of truth for Stephen's Home Screen web apps. One folder per app; each Vercel project deploys from its folder.

| Folder | Live (stable domain, the only link to save) | Vercel project |
|---|---|---|
| out-the-door | https://out-the-door-omega.vercel.app | out-the-door |
| poland-lift | https://poland-lift.vercel.app | poland-lift |
| charleston-life | https://charleston-life.vercel.app | charleston-life |
| dads-bedtime-library | https://dads-bedtime-library.vercel.app | dads-bedtime-library |
| bride-workout-plan | https://bride-workout-plan.vercel.app | bride-workout-plan |

Rules: edit files here, commit, push to main; never upload a deploy that isn't in this repo. Never create a new Vercel project or app copy. Verify on the stable domain after every deploy.
Out the Door and Charleston Life are public builds of the private hub artifacts; the build scripts from the Mac (DEPLOY.md, build_*_pub.py) belong in `<app>/build/` once copied in.
`tools/snapshot.py` re-downloads what is live (Actions → Snapshot live apps → Run) if this repo ever drifts from production.
