# John Family Fitness

The John family's training app: each member has their own plan and check-ins, plus a family leaderboard. Started as Sean's Middle Blocker tracker (his page keeps that program and heading).

- Live: https://sanishj.github.io/john-family-fitness/ (GitHub Pages, `main` branch, repo root). The old `sean-training-program` address is a separate tiny repo that only forwards here.
- Repo: `sanishj/john-family-fitness` (renamed from `sean-training-program`)
- Firebase project: `sean-mb-dev-program` (Spark/free tier; keep it that way, no billing)

## Who I'm working with
Sanish is not a developer. Spell out steps, explain what a command does before running it, and keep changes small and easy to verify.

## How it's built
- Vanilla HTML/CSS/JS: `index.html` (markup), `css/app.css`, `js/app.js`, loaded with plain `<link>`/`<script>` tags. No framework, no build step, no bundler. The app is being expanded to the whole family; the agreed plan (multi-member, `allowedUsers` in Firestore, `sessions` data model, leaderboard) splits code further into `js/*.js` and `plans/<member>.js`.
- Firebase **compat** SDK v10.12.2 via `<script>` tags from gstatic (namespaced `firebase.*` API, not ES modules).
- The Firebase `apiKey` is a public project identifier, not a secret. GitHub secret scanning flagged it once; that was a false positive. Access control lives in `firestore.rules`.
- Signed-out visitors and unknown accounts see the `#welcome` landing (member.js `showWelcome`); Sean's page (`#seanPage`) only shows when signed in. Brand bar + `icon.svg`, PNG icons and `manifest.webmanifest` give the home-screen name "Family Fitness". Don't add `apple-mobile-web-app-capable`: full-screen iOS web apps break the Google sign-in pop-up.
- Layout: iPhone-style bottom tabs (`js/tabs.js`): Today · Plan · History · Family. The active tab is `body[data-tab]`, taken from the address hash (#today/#plan/#history/#family); CSS hides any `[data-tab]` block not in the active tab, so moving content between tabs = changing its `data-tab`. Today = week strip + next workout + big Log button (above a fold-away exercise list) + leaderboard teaser (`Board.fillMini`). Sean's Today card is `renderToday()` in app.js; his per-day buttons on Plan still work. The leaderboard (`#familyBoard`) and Account card live on Family. member.js calls `Tabs.enable()` (off on the welcome screen).
- Design review: project skill `.claude/skills/web-design-guidelines` (Vercel's Web Interface Guidelines, pinned + checksummed). Run it on UI changes; fixes so far live in the "Design review fixes" block at the end of `css/app.css`.
- Design: CSS custom properties for light/dark (`prefers-color-scheme` + `data-theme` override), Oswald + Work Sans, mobile-first with iOS safe-area insets.

## Access model
- Family list lives **only in Firestore**: `allowedUsers/{email}` = `{ memberId, role: "member" | "admin" }`, edited in the Firebase console (no emails in this public code). Members: sanish (admin), sean, anitta, shane, sam; Annie later.
- `firestore.rules`: each member reads/writes their own `trackerData/{memberId}` (and `{memberId}-dev`); admin reads all trackerData; whole family reads `leaderboard/*`, each writes only their own; nobody writes `allowedUsers` from the app. Verified Google emails only.
- Rule tests: `npm run test:rules` (Firestore emulator, needs Java). Run them before every `npm run deploy:rules`.
- Page structure: `js/core.js` (Firebase init, emulator switch, `-dev` doc ids, allowedUsers lookup, shared helpers) → `plans/<member>.js` (plan data in `window.PLANS`) → `js/app.js` (Sean's static page in `#seanPage`) → `js/member.js` (every other member's page in `#memberPage`, drawn from their plan; admin gets the `#familyBar` switcher and sees others read-only). A member with no plan file yet sees "your plan is coming soon" on Sean's page.
- Adding a member = write `plans/<id>.js` (same shape as `plans/sanish.js`) and add its `<script>` tag in `index.html` before `js/app.js`.
- Plan sessions: `{ kind: "plan", slot: "A".., location: "home"|"gym" }` or `{ kind: "freestyle", type, minutes?, note? }`. Next-up = slot after the newest plan session by `at`, any location; freestyle never moves it.
- Leaderboard (`js/leaderboard.js`, `#familyBoard`): each person's own app publishes `leaderboard/{memberId}` = `Core.computeSummary(sessions, goals)` when they open their page and after every save (Sean's from app.js, goal 4 plan sessions, plus a vertical-jump badge). Weekly % = goal counts up to target + 0.5 per extra session, ÷ targets, capped at 120%. Summaries go stale until that person opens the app again, so the board rolls them forward by `weekKey`. Monthly champion = best average weekly % over completed weeks (a week belongs to the month of its Thursday). Annie is a "Coming soon" row until she has a plan + allowedUsers record.
- Videos: candidates found via YouTube search, picked by hand from reputable channels (no profanity titles), checked embeddable via YouTube oEmbed. Sanish reviews picks before a plan goes live.

## Data: `trackerData/sean`
```js
{
  sessions: [{ id, kind: "plan", slot: "day1".."day4", at: "<when done, ISO>", loggedAt: "<ISO>",
               backdated?: true, approx?: true, legacyKey?: "<isoWeekKey>-day<N>" }],
  completions: { ... },                 // OLD format, kept untouched as a backup; never written anymore
  phase: "1" | "2" | "3",
  vj: { vj1, vj4, vj8, vj12 },          // inches, as strings
  startDate: "YYYY-MM-DD",             // backfilled from earliest session if missing
  dismissedPhaseSuggestion: "2" | "3" | null
}
```
- If `sessions` is missing, the app converts `completions` once (`sessionsFromCompletions`, via `normalizeCompletions`, which handles legacy bare `true`) and saves with `merge: true` so `completions` survives. `saveState()` must stay `merge: true`.
- Sessions with `approx: true` + `legacyKey` get their date recomputed on every load (`healSessions` → `approxDateForKey` / `mondayOfIsoWeek`). Build dates in **local time anchored at local noon**, never `Date.UTC`-then-display; an earlier UTC version showed dates one day early in US timezones.
- "Did this on another day?" backdating: up to `BACKDATE_MAX_DAYS` (7) back, never future; stored with `backdated: true`. Activity log rows have a remove (✕) for the owner.
- Local dev (localhost / 127.0.0.1) reads and writes `trackerData/sean-dev` instead, and shows a red TEST DATA badge. Never point local testing at `sean`.
- Full offline testing: `npm run emulators`, `npm run seed`, then open `http://localhost:5500/?emulator=1` and sign in with a fake account from the browser console: `firebase.auth().signInWithCredential(firebase.auth.GoogleAuthProvider.credential(JSON.stringify({sub:'x', email:'onlyseanjohn@gmail.com', email_verified:true})))`.

## Product rules (deliberate, don't "fix")
- **Phase advance is only a suggestion.** `checkPhaseSuggestion()` shows a banner based on weeks since start. Only the owner can switch phases, so a kid who missed sessions isn't pushed into harder plyometrics.
- **Rotation, not weekdays.** Workouts go Day1→2→3→4→1 (`nextUpDay()`); club practice moves around, so nothing is tied to Tue/Thu/Fri/Sat.
- **Calendar shows the real date** from completion timestamps (`buildCompletedDateSet()`), not a nominal weekday.
- Day icons are the same everywhere: day1 🦵 lower, day2 💪 upper, day3 ⚡ power/conditioning, day4 🔄 full body/mobility.
- Exercise demos: Sean's plan links to YouTube **search results**. The family plans (agreed Nov 2026) use one embedded, Sanish-reviewed video per exercise (click-to-load, youtube-nocookie) plus a search link as backup.
- Offline: `db.enablePersistence()` is required. Every write shows Saving/Saved/Failed. Missing persistence once made "Mark complete" fail silently on gym wifi.
- Vertical jump: Planet Fitness has no wall to mark, so it's measured with phone flight-time apps.

## Workflow
- Run locally: `npm run serve`, open http://localhost:5500 (Google sign-in works on localhost).
- Deploy the site: commit and `git push` to `main`; Pages updates in about a minute.
- Deploy rules: edit `firestore.rules`, then `npm run deploy:rules`.

## Backlog
- Printable one-page plan backup.
- Nutrition/recovery companion sheet.
- Gym-day reminders: needs service worker + manifest + FCM + a scheduler. Cloud Functions need the paid Blaze plan, so look at a free scheduler (e.g. GitHub Actions cron) first.
