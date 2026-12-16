# CLAUDE.md

Read this first in every new session on Community Cool.

## 1. Read the plan first
Read **[docs/ROADMAP.md](docs/ROADMAP.md)** before changing anything. It holds what's built, every decision so far,
what's in progress and what's next. Build only what the owner asks for now.

## 2. Follow the standing rules (full wording in the roadmap)
- **Subtle changes only.** Unless the owner explicitly asks for a big change, keep every change small and keep the
  existing look, layout and wording wherever they aren't the thing being changed. When in doubt, do less and ask.
- **Sun Prairie, WI first**, built mainly for the **school district**. Every event comes from, or is approved by, a **pre-approved organisation** (Library, schools, Parks & Rec, Community Ed…).
- **Middle and high school kids** use it **with parent approval**; **parents of younger kids** use it on their child's
  behalf. **Parents must feel comfortable** with anything a kid under 18 can see or do.
- **Friends only see a count** of kids checked in, never names. **No big chat features** (no chat, comments or DMs).
- **Compact mode**: dense, small, side-by-side layouts. **Flag anything that drifts from compact.**
- Header is always solid; scrolled content never shows through.
- **Sample dates avoid holidays**: no sample event on Dec 24, Dec 25, Dec 31 or Jan 1 (`ordinaryDay` in `src/dates.ts`).
- **School Challenge leagues**: schools only compete within their league (Middle School, High School); each user sees
  their own league by default. Leagues are data in the community file, so more can be added.
- **No stock photos.** Event covers are always designed (each category: its own color family, pattern and Lucide
  icon, plus a word saying what the event is). Hosts pick 1 of 3 looks, never upload a cover. Real photos appear only
  in "Photos from the host" (faces blurred).
- **Web app first**, later wrapped for the App Store.
- **Fake sample data only.** No real children's information, ever. Keep the roadmap's Safety rules everywhere.

## Brand (owner, Dec 2026)
- **Logo**: a lime map pin with a near-black bolt inside, on the purple-to-pink gradient tile (top-left purple to
  bottom-right pink). Drawn once in `scripts/make-icons.cjs`; run `node scripts/make-icons.cjs` to regenerate
  `public/favicon.svg`, `apple-touch-icon.png` (180), `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (pin
  inside the middle 80%) and `og-image.png` (1200x630). App icons are always **full-bleed squares**: no frame, no
  drawn-in corners, no transparency (iOS rounds the corners itself). Bump `?v=` on the icon links when they change.
- **Colors**: lime accent `#c6ff3d`, near-black `#0b0b12`, gradient purple `#8b5cff` → pink `#ff3d8b`.
- **Wordmark**: "Community" in white, "Cool" in **solid lime everywhere, never a gradient**. The header is text-only,
  with no icon next to the name, and keeps at least 8px between "Cool" and the points pill (checked at 375px, 1,200 pts).
- **The bolt stays the points symbol** (points pill and elsewhere).
- **Opening**: X-style pop in `index.html`: the icon (96px) centered on near-black, hold ~300ms, dip to 85%, zoom to
  15x while fading; 800ms in all (under 1 second). Only on a fresh open (per-session flag), never on tab or role
  changes; tap to skip; Reduce Motion gets a 150ms fade; phone view only (not on the computer view with the QR panel).
  Test browsers skip it unless localStorage `cc-splash` = `on` (`tests/e2e/brand.cjs`).
- **Tagline** for link previews: "Find events. Check in. Earn prizes."

## 3. Working with the owner
- The owner has never coded and tests on their iPhone. Explain things in plain words.
- Check facts on the web and cite them before stating them; never send the owner's personal details to outside services.
- Build in small pieces and show each one working (phone-size screenshots, then the live link).

## 4. The project
- React + TypeScript + Vite. `npm ci`, `npm run dev`, `npm test`, `npm run build` (output in `dist/`).
- Click-through checks live in `tests/e2e/` (run against `npx vite --port 5173`); update them when behaviour changes on purpose.
- Demo state lives on the phone (`src/demoState.ts`, bump `VERSION` if its shape changes). Points numbers live only in `src/rules.ts`.

## 5. Always test before finishing
- **Test at iPhone size** with `tests/e2e/phone.cjs` (Playwright iPhone 13: 390 wide, touch on, mid-afternoon time zone).
  Nothing may hide under the bottom tab bar. A check passes only with `errors: []` and no `FAIL` / `TimeoutError`
  (see "How we test and publish" in the roadmap; `step0.cjs` is obsolete; `covers.cjs` checks the designed covers;
  `header.cjs` checks the solid header on every tab for all four roles; `livecorner`, `popup`, `swipe`,
  `checkinagain`, `safearea` check the Dec 12 subtle fixes; `brand` checks the branding pass).
- Covers keep the top-right LIVE-badge corner free of text; full-screen top rows add `env(safe-area-inset-top)`;
  bottom sheets close by swiping down (`src/sheetDrag.ts`); points never pay twice for one event (check in again).
- Run `npm test` and `npm run build`, check for console errors, and re-run the e2e checks for any screen you touched.

## 6. Ship to main
When the work is done and tested: commit on the session branch, open a pull request, and merge it into `main`.
Merging to `main` updates the live demo: **https://communitycool.github.io/community-cool/**
(the publish workflow runs the tests, builds, and posts to GitHub Pages; check that it went green).

## 7. Update the roadmap at the end of every task
Before finishing, update **docs/ROADMAP.md**: tick what shipped, add new decisions to the decision log,
and refresh "In progress" and "Next".

## 8. Finish with a short, beginner-friendly summary
- what changed, as the owner will see it in the app
- what was tested, and that it's live on the demo link
- anything that didn't work, anything that drifted from compact mode, and anything the owner must do (exact taps)

## 9. Future plans (don't build yet)
- Elementary schools will be a 3rd separate league. Elementary accounts will likely be run by parents on behalf of their
  kids. When a kid moves up to middle or high school, a parent can grant them their own access. The age at which parent
  permission is no longer needed is still undecided and goes to the privacy/legal review.
  (The league code is ready for it: add an `elementary` entry to `leagues` and give those schools `league: 'elementary'`.)
