---
name: check-app
description: Check that a phone app really works, live, from opening it to its main action to its saved data. Use after deploying a change to an app in this repo, after a database change, or when someone says an app looks broken.
---

# Check an app

**Goal:** know, from the user's side, that the live app opens, does its main job and keeps its data.
**Scope:** the app you changed. Check all of them only when asked, or after a change to shared data or `shared/theme.css`. Run each part once.

## Limits
- Never press anything that sends, posts, schedules, books or deletes. In Katie HQ, use only `?preview`.
- Never tick a to-do in Out the Door, on the first card (Done), in the 7-day list or in Do next: it changes the shared list on both phones.
- Never type a passcode or sync key, or guess one.
- Never turn on phone alerts in a test browser.
- Remove what you added. A test browser may hold leftovers from an earlier check, so judge by what you just did.

## 1. The code
`python3 scripts/check-apps.py <app>` (scripts parse, theme matches).

## 2. The right version is live
Vercel `get_deployment` on the app's stable address: state READY, and no commits listed by `git log <its commit>..origin/main -- <app>`. If there are some, that change isn't live yet (one that only touches `vercel.json` can wait). (In a shallow clone, run `git fetch --unshallow` first.)

## 3. The taps
Open the stable address (README.md) in a browser about 390px wide (500 is fine if that's the narrowest). Take one screenshot of the first screen: nothing cut off, overlapping or stuck on "Loading".

| App | Main action | Its data is right when |
|---|---|---|
| out-the-door | Open "Do next" and add "App check". Open `/?go=<id of an open to-do>` | "App check" is still there after the reload, and the list opened at that to-do. Remove "App check" with its ×. `/cal/<same id>.ics` returns that date. |
| mission-control | Read the page, then search "library" | Under the navy card, "Today" lists only today's and late to-dos, and "Later" is closed. After a second or two the bottom shows the last full check, not "saved copy". The search finds Charleston Life places. |
| charleston-life | Tap "Plan our day" | A plan shows a leave time, weather, a stop with hours or "check hours", and drive times. Weather and tides are filled in. `/?away` shows the days-until-home cover with made-up numbers. Open "Someone's sick or hurt": Sweetgrass and MUSC each say open, closed or call first, matching the time in Awendaw. Call nobody. |
| poland-lift | Without a key: Start, tick set 1, reload | "1 of N sets done" is still there, and the line at the top says the workout is on this phone only. Tap Cancel twice to discard; Today then offers "Put it back" for a day. Type a weight and tap ✓ straight after: it ticks. Never tap "Finish and save" or "Save changes". |
| katie-command-center | Open `/` and then `/?preview`, and open the Inbox tab | `/` shows only the passcode screen. The preview shows sample cards on both tabs. Press nothing inside a card. |
| family-tree | Open `/#demo` and tap a person, then open `/?gate` | The sample person's page shows facts with how sure each is, and `<b>` shows as plain text. `/?gate` shows only the passcode screen. |
| dads-bedtime-library | Tap "Tonight's story", go to the last page, then open the night light | Every page shows a picture and words, and the end screen says goodnight. Without the passcode the names read "Big Kit" and "Little Kit". "Send Dad something" and "Record for the girls" ask for the passcode. Never record, add a photo or type the passcode. |
| bride-workout-plan | Type a weight in Day 1, then reload | The weight is still there. Clear it. |

Then try what you changed, the way its user would.

## 4. The saved data
Run [data-check.sql](data-check.sql) whole through the Supabase connector (project `mazzewarqaggymzjbnll`). It only reads. Every `ok` should be true; a false one names what broke. It covers all apps at once, including that locked data can't be read without a passcode.

## Report
One line per app: works, or what you did, what you saw and what you expected. Say what you couldn't check, like a locked app's real data on a phone. If this page is out of date with the app, fix it in the same change.
