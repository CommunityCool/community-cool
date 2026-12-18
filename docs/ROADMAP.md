# Community Cool roadmap

**Read this first.** This is the master plan for Community Cool. Every session reads it before changing anything,
follows the standing rules, and updates it at the end of every task (what shipped, new decisions, what's next).

**Live demo:** https://communitycool.github.io/community-cool/ (updates on every merge to `main`).

## What this is
A clickable **demo** web app to win buy-in from the Sun Prairie (WI) school district, city, and sponsors.
Kids find local public events, check in, earn points, level up, and redeem prizes.
**Fake sample data only. No real children's information, ever.**

---

## Standing rules (owner, Dec 2026; apply to every task)
1. **First community: Sun Prairie, WI**, built mainly with the **school district** in mind.
   **Events come from pre-approved organisations** (Library, schools, Parks & Rec, Community Ed, etc.).
   Every event either comes from one of them or goes through that org's approval queue before kids see it.
2. **Who uses it:** **middle and high school kids** use it themselves, **with parent approval** (own account from grade 6).
   **Parents of younger kids** use it on their child's behalf (chaperone mode). **Parents must feel comfortable** with
   everything anyone under 18 can see or do. If a feature would make a parent uneasy, don't build it; ask the owner.
3. **Friends only see a count of kids checked in.** Never names, never who. **No big chat features**: no chat,
   comments, or DMs (see Safety rules below). Any future "friends" idea must stay count-only and parent-approved.
4. **Compact mode.** Keep the design compact, like social apps' compact mode: dense, small, side-by-side layouts, one
   filter row, nothing shown twice, short labels, slim banners, long lists collapsed behind "See all".
   **Flag anything that drifts from compact** (in the summary to the owner) instead of quietly shipping it.
5. **Web app first, later wrapped for the App Store** (Capacitor; the build already uses `base: './'` so it can be wrapped).
6. Plus the **Safety rules** below, which must hold everywhere.

## Safety rules (must hold everywhere)
No chat, comments, or DMs. Only approved hosts post photos; kids can't post.
Positive-only reactions (🔥 👏 ❤️ 🤩). Leaderboards are school totals only, never a student's name.
Share/recap cards carry no name. Nudges: never in school hours or after 9 PM, max 1 a day, parents control the kinds.
Kids are never named or tagged in photos. Host photos: wide shots, hands and activity only, never close-ups, all faces
blurred automatically before posting, and anyone can report a photo (it hides at once). No photo settings (owner,
Dec 18 2026). Location is checked only once, when a kid taps Check in (host code as backup), never tracked after.
Check-out happens when the event ends or the kid taps Check out. Show counts only, never names, for who's going or
checked in. Teen profiles are minimal. Admins can remove content and suspend accounts.

---

## Status

### Built so far (all live on the demo)
- [x] 0. Setup: project, CLAUDE.md, demo memory + Reset demo
- [x] GitHub repo (CommunityCool/community-cool) + publish workflow (`.github/workflows/deploy.yml`: tests, build, GitHub Pages)
- [x] 1. App shell (tabs, "Viewing as" role switcher: Teen / Parent / Host / Approver, demo tag)
- [x] 2. Fake Sun Prairie events + Explore list with filters
- [x] 3. Event page (I'm going, counts, host photos, reactions)
- [x] 4. Map view (real OpenStreetMap, checked pin positions)
- [x] 5. Check-in (pretend/GPS, stay bonus, host code, daily max)
- [x] 6. Points & levels, minimal profile
- [x] 7. Store & redeem (pickup ticket / QR coupon)
- [x] 8. Parent view (approve, photo setting, removal request, chaperone mode)
- [x] 9. Host view (submit event, rotating code, photo posting rules)
- [x] 10. Approver/admin view (queues per org, remove content, pause accounts, action log)
- [x] 11. Polish, go live, meeting demo script (`DEMO-SCRIPT.md`), app icon, laptop QR code
- [x] Design pass: poster covers per event kind, scoreboard covers for school games, Lucide icons only, compact Explore
  list, typographic prizes, flat badges/avatars, Archivo font, calmer dark look, host cover photo upload; then Wikimedia
  Commons photos on 14 events + Photo credits screen, activity tiles instead of letters, sport named on drop-in tiles.
- [x] Phase 1: category icons, Discover feed, weekly streaks, badges, I'm going → reminder + Add to calendar, full points
  history with "Something's wrong?"
- [x] Phase 1.5: auto check-out + parent check-out alerts, location primer + host-code backup, +10 follow-through
  (no no-show penalty), automatic face blur + one-tap photo removal, spots left + first-X prizes
- [x] Phase 1.5 fixes (owner tested): no "left the area" tracking, "checked out of [event] at [time]" alert, 10-minute
  lock-in for points + prizes, going ≤ limit, 🤩 reaction, one-line bonus text, basketball gym photo for Hoops Night
- [x] Phase 2: School Challenge (share-based, weekly), I'm bored, unlockable avatars, nudges with quiet hours + parent
  switches, Winter Season (look, badges, 6-step reward track, recap card)
- [x] Phase 2 fixes + simplify pass (owner tested): saved check-in end time, compact Explore row + closable approval
  banner, Me tabs (Progress / Rewards / Settings), one points number
- [x] Compact-mode pass (owner): season line fix, live events only in the carousel, no headline, Filter button + days in
  one row, compact Me header, level ladder shows current + next
- [x] Polish (owner, Dec 12 2026): "While you were away: +N from [event]" popup when the app reopens after a check-in
  ended; Winter reward track collapsed to the next reward with "See all 6"
- [x] Designed covers, no stock photos (owner, Dec 12 2026): every Wikimedia photo, the Photo credits screen and the
  host cover upload removed; each category has its own color family, pattern and Lucide icon on every tile and
  poster; hosts pick 1 of 3 looks; school name on Me → Progress opens the School Challenge
- [x] Sample tweak (Dec 12 2026): Prairie View a close 2nd in its league, another school won last week
- [x] Owner fixes (Dec 12 2026): solid header on every tab, sample events skip Dec 24/25/31 + Jan 1, School Challenge
  split into Middle School and High School leagues with a Middle / High toggle
- [x] Subtle fixes (owner, Dec 12 2026): LIVE badge corner kept clear on every cover, smaller points popup on a solid
  card with clearer wording, swipe down to close any bottom sheet, Check in again after checking out, iPhone notch
  space at the top of the event page
- [x] Branding pass (owner, Dec 16 2026): new app icon (lime pin + bolt on the gradient tile, full-bleed), opening
  pop, header gap fix, solid lime "Cool" in the computer side panel, link preview card, Brand section in CLAUDE.md
- [x] Kid & parent batch (owner, Dec 17 2026): prizes only when everyone gets one, waitlist + "Still going?",
  three kinds of notifications (simulated), reminder buttons only when notifications are off, reminder-wording bug
  fixed, photos rethought (Report, no parent Photos tab, no "no photos" option), phone back swipe, directions in
  your own map app, giveaways for everyone, longer logo hold, parent join-request lines, age tags + "Who it's for"
- [x] Host, approver & sponsor batch (owner, Dec 17 2026): Sponsor role + Prairie Scoops monthly view, prize
  option + spot limit on the submit form, K–5 on the age dropdown, approval by the host's own organization,
  "Community Schools" rename, "Other" kinds and activities, place search + new places, plain cover fallback, no random
  cover numbers, editing / withdrawing / canceling with notifications and approver undo, reported photos for approvers
- [x] Polish & My Shop batch (owner, Dec 18 2026): every time in Sun Prairie (Central) time incl. calendar links,
  reminder line split from "Add to calendar", labeled previews and no late reminders, waitlist spot asks about
  notifications, "Directions · Google Maps · Waze", swipe-back history fixed, spelled-out grades on list cards,
  "Going with Mia", photo settings removed, centered H, sponsor Stats (fixes) + All time graph + My shop tab
- [x] Here now count fix (owner, Dec 18 2026): every sample event has a realistic "here now" number (Cardinals Girls
  Basketball game: 27), so no live event shows "0 here now"; shown only while live
- [x] Spanish and polish (owner, Dec 18 2026): English / Español for every view (Me → Settings → Language, phone
  language on first open, tú for teens and usted for adults, Spanish dates, sample descriptions with "Traducido
  automáticamente · Ver original"); Welcome back badge; "here now" on the event page while live; "Fewer than 5"
- [x] Project notes (Dec 2026): this roadmap split out of CLAUDE.md; CLAUDE.md is now a short "start here" file.

### In progress
- Nothing is half-built. The **Polish & My Shop** batch (Dec 18) and both Dec 17 batches (**Kid & parent**,
  **Host, approver & sponsor**) are waiting for the owner to test them on their phone. The **compact-mode pass** (live since Dec 10 2026), the **Dec 12 polish** (away popup,
  collapsed reward track) and the **designed covers + school name** round (Dec 12 2026; owner tested it: all good) and
  the **header / holidays / leagues** fixes and the **subtle fixes** round (Dec 12 2026) are **waiting for the owner to test them** on their phone. Next session: ask how it went and fix anything they found before starting new work.
- Every owner test so far has produced a short fix list (Phase 1.5 fixes, Phase 2 fixes + simplify, compact pass);
  expect the same pattern: fix, re-check every screen against compact mode, publish, send phone screenshots.

### Next (only when the owner asks)
- Keep doing owner test → fix passes, checking every screen against **compact mode**.
- Maybe later: a separate **school hub** screen (owner, Dec 12 2026: "Don't build a separate school hub screen yet").
- **No stock photos** (owner, Dec 12 2026): Wikimedia and Unsplash are both off the table for event covers. Real
  photos belong only in "Photos from the host" (faces blurred).
- More elementary schools could be added: Eastside, Westside, C.H. Bird, Horizon, Meadow View, Token Springs.
- Next season after Winter: copy `src/seasons/winter.ts`, point `currentSeason` in `src/season.ts` at it.

### Later / undecided (do NOT build yet)
- **AI event importing:** events from an approved organisation's official calendar (e.g. the Library's or the
  district's) can auto-publish with a "From [org] calendar" label; that org's approvers can spot-check them.
  Everything else (other sources, individual hosts) goes to the normal approval queue. AI cleans up the wording
  (title, time, place, who it's for); anything it's unsure about (place, date, age range, free or not) is flagged for
  a person to review before it's published.
- **Parent-approved friends list**: must stay **count-only** (friends see how many are checked in, never who).
- **Preset quick messages**: only if it stays tiny and preset (no free typing); see "No big chat features".
- Monthly attendance bonus · real sponsors · more communities (multi-city ready: `src/community/<city>.ts`).
- **App Store release** via Capacitor (`webDir` = `dist`), after the web app is proven.
- Real accounts with real kids (see Pre-launch list).
- **Elementary league** (owner, Dec 12 2026, not built yet): elementary schools will be a 3rd separate league.
  Elementary accounts will likely be run by parents on behalf of their kids. When a kid moves up to middle or high
  school, a parent can grant them their own access. The age at which parent permission is no longer needed is still
  undecided and goes to the **privacy/legal review**. Code is ready: add `{ id: 'elementary', ... }` to `leagues` in
  `community/sun-prairie.ts` and give those schools `league: 'elementary'`; the toggle then shows 3 options.

### Pre-launch list (must be done before real kids use it)
- **Confirm bell times + school holidays with the district** (school-hours quiet time is a 7:30–3:30 weekday
  placeholder; holidays aren't handled yet).
- Real accounts need COPPA parental consent + a legal/privacy review.
- Real face detection + blurring on every photo before upload (the demo only shows the step).
- Signed single-use prize codes checked by a server.
- **Real push notifications** (needs a server, and on iPhone the app added to the Home Screen; see CLAUDE.md).
- **Real texts/links for parent approval requests** (the demo only shows the wording).
- **Real prize-code scanning at sponsor shops** (ties into the server-checked prize codes above).
- Own or paid map tile provider for heavy use (OSM tile policy).

---

## How it works today (decision log)
Detailed decisions behind every screen. Keep these current when behaviour changes on purpose.

### Tech decisions
- React + TypeScript + Vite. Run locally with `npm run dev`; build with `npm run build` (output in `dist/`).
- `npm test` runs the automatic points, store, family, host and admin tests (`tests/*.test.ts`, Node's built-in test runner).
  The publish workflow runs them before every build, so broken points math never goes live.
- `tests/e2e/covers.cjs`: no photos in any cover, every small tile has its category icon + a word (never one letter),
  the big cover shows the category icon, no Photo credits anywhere.
- `tests/e2e/header.cjs`: the top header is solid and the same height on every tab for all four roles after scrolling
  (nothing behind it can be seen).
- `tests/e2e/phase2.cjs`: Phase 2 click-through (Explore compact row + banner dismiss, School Challenge, I'm bored,
  Me tabs, one points number, avatars, season card + recap, nudges incl. automatic delivery on a fake clock, and a
  check-in reopened 3 hours later that must end at its saved end time; plus the compact-mode checks). `tests/phase2.test.ts`: the Phase 2 rules.
- `tests/e2e/phase1.cjs`: Phase 1 click-through (Discover, reminder + calendar, streak, badges, history).
- `tests/e2e/stepN.cjs`: phone-size click-through checks per step (run locally against `npx vite --port 5173`).
  Update them when a step's behavior changes on purpose.
- `base: './'` in vite.config.ts lets the same build work on GitHub Pages and inside Capacitor (iPhone/Android wrapper later; Capacitor `webDir` = `dist`).
- No server for the demo. State lives on the device (localStorage) in `src/demoState.ts`.
  A "Reset demo" button returns it to the starting point. Bump `VERSION` there if the state shape changes
  (now 2: saved check-ins carry their end time; older saves start fresh).
- Multi-city ready: city-specific settings live in `src/community/<city>.ts`.
  Sun Prairie is first (`src/community/sun-prairie.ts`).
- Points/levels numbers live only in `src/rules.ts`.
- Hosting: GitHub (code) + GitHub Pages (https demo link). claude.ai artifact
  links can't be used: they block map images and GPS.
- Map: real OpenStreetMap via Leaflet, with OSM attribution shown.

### How we test and publish (learned the hard way; keep doing this)
- **Phone size:** the click-through checks use Playwright's **iPhone 13** profile (`tests/e2e/phone.cjs`: 390 px wide,
  touch on, 390x844 screen) and pick a **time zone where it's mid-afternoon**, so live sample events exist at any hour.
  `passPrimer(page)` taps through the location screen. Screenshots for the owner use `deviceScaleFactor: 2`.
- **Run every check, and read the result properly.** A check counts as passing only if its output has `errors: []`
  and contains **no `FAIL` and no `TimeoutError`**. (Lesson: `phase1.cjs` printed FAIL for a while unnoticed because
  only errors/timeouts were looked at.) Sweep: `step1`–`step11`, `fixes`, `phase1`, `covers`, `header`, `phase15`, `phase2`, `livecorner`, `popup`, `swipe`,
  `checkinagain`, `safearea`, `brand`.
  `step0.cjs` is obsolete (it tests a "+50 test points" button removed long ago); skip it.
- **Test the built copy too:** `npm run build`, then `npx vite preview --port 4173 --base /community-cool/` and run
  `node tests/e2e/phase2.cjs http://localhost:4173/community-cool/` (the cloud workspace can't open the live site
  itself; its network blocks communitycool.github.io).
- **Publishing:** after a merge to `main`, watch `gh run list --repo CommunityCool/community-cool --limit 1`. The
  GitHub Pages step sometimes sits in "waiting" for 10+ minutes before going green; that's GitHub, not us.
- Running the checks rewrites `screenshots/`; commit those too so the working tree is clean.
- Automatic nudges are switched off in test browsers (`navigator.webdriver`) unless localStorage `cc-auto-nudges` = `on`.

### Working rules from the owner (outside the app)
- **Check facts on the web and cite them** before answering factual or rules questions (e.g. school names, bell times,
  place addresses). Don't present unverified details as fact.
- **Privacy:** never send the owner's name, email or other personal details to outside services. The only approved
  identifier is the project's public GitHub page (it was used in the old Wikimedia User-Agent; no longer needed).

### Demo decisions (from the owner)
- Shown with a web link opened on phones.
- A "Viewing as:" role switcher (Teen / Parent / Host / Approver), with no passwords.
- Check-in defaults to a "Pretend I'm at the event" button. There's an option for real phone GPS.
- (The first plan said "bright and sporty"; the owner's design pass replaced that with the calmer look below.)
- Look: dark-mode-first, teen-app patterns (Snapchat/TikTok/Instagram), bottom tab bar, progress rings,
  small celebratory animations. **Design pass (Dec 2026, owner asked: "modern and a bit mature, not a kids'
  app")**: near-black flat surfaces (#09090b / #141418), smaller corners (12 px), lime/pink/violet used
  sparingly, one font: **Archivo** (variable width, OFL, bundled via @fontsource; Fraunces only for the
  "book cover" poster style). Small uppercase section labels, outline chips, "Viewing as" is a dark chip
  with a role-color dot. Logo is plain white with lime "Cool". All design-pass CSS is one block at the end
  of `src/index.css` ("Design pass").
- A "SAMPLE DATA — DEMO ONLY" tag is always visible (pinned in the sticky header). Real orgs are named only as
  approvers (no logos). Sponsors are made-up businesses.
- Event pictures: **always a designed cover, never a stock photo** (owner, Dec 12 2026: "Real photos clash with the
  app's bold poster style"). See Event covers. The Wikimedia Commons photos (Dec 2026), their Photo credits screen and
  credit lines were all removed. The only real photos in the app are hosts' photos *from* the event (faces blurred).

- **Standing design rule: compact mode** (owner, Dec 2026: "I prefer compact layouts like social apps' compact
  mode"). Default to dense, small, side-by-side layouts: no big page headlines (the header already says where you
  are), one filter row (extra filters behind a **Filter** button), nothing shown twice on a screen, small avatars
  with text beside them, long lists collapsed to what matters with "See all" to expand, short button labels,
  slim banners. Check every new screen against this before showing it.

### App structure
- `src/roles.ts`: the 4 roles, their sample person, and each role's bottom tabs
  (Teen: Explore/Map/Check in/Store/Me · Parent: My kids/Events/Photos ·
  Host: My events/Submit/Live code · Approver: To approve/Safety).
- The "Viewing as" button (top right) opens a bottom sheet to switch role. Reset demo lives
  in the same sheet. The chosen role is remembered on reload; reset goes back to Teen.
- Role colors: Teen lime, Parent sky blue, Host pink, Approver violet.
- Icons: **one set only, Lucide** (lucide-react, ISC license), used small: nav bar, category chips, labels.
  `src/components/Icon.tsx` maps our names to Lucide icons. No custom cartoon drawings anywhere.
- All tabs are built. (`src/screens/Placeholder.tsx` is no longer shown anywhere.)

### Sample data (src/data/)
- 28 fake events (`events.ts`). Dates are written as "days from today" and times are
  local, so the demo always looks current. Three events are "happening now" (rounded to quarter
  hours) so check-in can be shown in meetings: Hoops Night and Sticker Lab (grades 6–12) and
  Family Build Hour (all ages, for chaperone mode).
  **All sample event times stay within 8 AM–9 PM** (owner asked, Dec 2026; `src/liveTimes.ts`, tested
  for every hour). Before 8 AM the live events are placed this evening; after 9 PM, tomorrow evening;
  the Check in tab then says "Sample events run between 8 AM and 9 PM". The host Submit form only
  offers 8 AM–9 PM times. Click-through tests use `tests/e2e/phone.cjs`, which picks a time zone
  where it's mid-afternoon, so they pass at any hour.
- Events that have ended are hidden from Explore.
- Places (`places.ts`) are real public Sun Prairie places with checked addresses.
  Map positions come from OpenStreetMap (Dec 2026) and were checked by zooming in on each pin
  (screenshots/step4-pin-check.png). Parks use the park's center (Wetmore: east shelter);
  Angell Park's center is on the speedway infield; schools use OSM's school point (on campus).
  Step 11 added (owner asked): Prairie View, Central Heights and Patrick Marsh Middle Schools,
  Royal Oaks, Creekside and Northside Elementary, and the Westside Community Services Building
  (2598 W Main St; it also houses a fire station). Addresses from school directory sites
  (SchoolDigger etc.), positions from OSM and checked on the map (screenshots/step11-pin-check.png);
  Prairie View and Patrick Marsh pins were moved from their fields onto the buildings.
  Elementary events are "All ages" family events (good for chaperone mode).
- School games (design pass): Cardinals girls (vs Verona) and boys (vs Middleton) basketball at East;
  the JV doubleheader is now "Wolves JV Basketball Doubleheader" at West (vs Memorial); the sample pending
  volleyball is "Wolves Volleyball: Home Game" (vs Verona). Opponents are real conference schools, games are made up.
- Host adults are made up. Orgs appear as hosts/approvers only by name.
- Counts ("going", "here now") are numbers only, never names.
- **Event covers** (design pass, replaced the Phase 1 glossy drawings; `src/covers.ts` tested,
  `components/EventCover.tsx`, `src/covers.css`): poster-style covers made from the event's own words, with
  bold type, textured gradients and film grain. Each kind has its own look, not just a color:
  - School games → **Scoreboard**: team color band, "CARDINALS VS VERONA", LED clock, Home/Away.
    Games set `game: { team, vs, home, sport }`; team names/colors in `community/sun-prairie.ts` `teams`
    (East Cardinals red/black, West Wolves navy/sky blue, from Wikipedia + WIBA; opponents are Big Eight schools).
  - Open gym → **Drop-in**: court lines, tape strip naming the sport ("FUTSAL · ALL LEVELS · FREE"), big "DROP IN".
  - Sports → **Athletic** (varsity stripes, big number) · Workshops → **Blueprint** (blue grid) · Art → **Print** (risograph blobs, misprinted title) · Library → **Book cover** (serif) ·
    Parks → **Trail map** (contour lines, real coordinates) · Parades → **Gig poster** · Museum → **Modern**.
  - **Each category = one color family + one pattern + one Lucide icon** (Dec 12 2026, so categories are easy to tell
    apart at thumbnail size, not just by color). Icons from `categoryIcon` in `src/scenes.ts` (trophy, basketball,
    wrench, palette, library, trees, party popper, landmark). The 3 looks stay in the family:
    Open gym charcoal / hardwood / blue court + orange tape · Sports pink / crimson / black + stripes ·
    Workshops blue / cyan / white graph paper · Art pink / yellow / orange + violet blobs ·
    Library cream / teal / black-and-gold book cloth with a spine · Parks forest / paper map / night map + contours ·
    Parades yellow / orange / night navy + rays · Museum cream / black / coral + shapes.
  - Big posters show the category icon in a round badge (top right). Hidden on Happening now cards and in Discover,
    where it would sit under the LIVE tag / counter and the category is already named.
  - The look is `coverVariant` (0–2) when the host picked one, otherwise picked from the event id so neighbors differ.
    Text auto-sizes (`fitSize`, tested).
  - The same cover works at every size (CSS container queries): wide cards show the full poster, Discover shows
    it tall. Small square tiles say **what the event is** (owner asked: no single letters): the category icon
    + a word (`tileWord` in covers.ts, tested: STICKERS, GAMING, ROBOTICS, FUTSAL, SCIENCE...).
    Game tiles show the sport with a trophy, the LED clock and "vs XXX"; open gym tiles show "DROP IN" with the
    basketball icon + sport on the tape strip (the big poster's tape also names it: "VOLLEYBALL · ALL LEVELS · FREE").
    The library tile's word and title leave room for the spine; sports tiles leave room for the stripes.
  - **Hosts don't upload a cover** (owner, Dec 12 2026). On Submit they see their category's cover and **Pick a look**
    (Look 1–3, saved as `coverVariant`). Older saved submissions may still carry a `cover` style; it's honored.
  - `scene` (activity, `src/scenes.ts`) now only picks the tile word (e.g. HOOPS, STICKERS); Submit suggests it from the title.
- **Explore list is compact** (owner asked): a 76 px square picture on the left, time / title / place /
  category + counts on the right, ~5–6 per phone screen. Big pictures only in **Happening now** (wide cards
  you swipe sideways, with a LIVE tag) and the **Discover** feed. The event page shows the cover as a card
  under a slim bar with the back button and labels, so nothing hides the poster's text.
- Store prizes are typographic gift-card covers (`components/PrizeArt.tsx`, e.g. "SLICE + DRINK").
  Badges are flat rings with a Lucide icon (`BadgeArt.tsx`). Avatars: see Phase 2 (style + color + frame, drawn in
  SVG by `Avatar.tsx`; Mia shows a plain "M" starter look).
- Host photos (`data/photos.ts`, `components/PhotoArt.tsx`) are drawn wide shots of the venue (the demo has no real
  photos). In the real app this is the one place real photos appear (faces blurred).
  People are tiny shapes with no faces. 3 per event: "Posted today" if live, otherwise "From last time".
- Explore filters (compact pass): **one row** = **Filter** button (opens a sheet with the categories; the button then
  shows the chosen one, e.g. "Library") + All / Weekend / each of the next 14 days.
- **Discover feed** (Phase 1, `screens/Discover.tsx`): the gradient "Discover" button on Explore opens a full-screen,
  swipe-up feed (CSS scroll-snap), one event per screen, using the same day/category filters as the list.
  Each screen: tall cover/photo (`EventImage`), category/LIVE/grades, title, when, where, counts.
  Right-side buttons: I'm going (teens only), 🔥 reaction, Details (opens the event page on top). "1 / N" counter,
  "Swipe up for more" hint, back button or Esc closes. No comments, counts only.
- "I'm going" is shared code (`src/going.ts` `toggleGoing`), used by the event page and Discover.

### Event page (src/screens/EventPage.tsx)
- Opens over Explore. The address shows `#event-<id>`, so the phone back gesture closes it
  and a link can open one event directly.
- Shows: when, a "checked in" count (live events) and a "going" count, an "I'm going" toggle
  (+1 to the count, remembered), a Check in button on live events, positive reactions on the
  event and on each photo (sample counts + yours), place + Directions (Google Maps search link),
  grades, free, "Hosted by" + "Approved by <org>" badge, about, and a swipeable host photo row.
- Safety text on the page: "Only numbers are shown, never names", "Only approved hosts post
  photos…", "No comments or messages here."

### Map (src/screens/MapScreen.tsx)
- Leaflet 1.9.4 with OpenStreetMap tiles, shown darkened (CSS filter) to match the app.
  OSM attribution is always visible. Pins are drawn in code (no image files), colored by
  category, with a count when a place has several events. Live pins pulse pink.
- Filters: Next 2 weeks / Happening now / Today / Tomorrow / Next 7 days, plus category.
  The map zooms to fit the shown pins. Tap a pin for a sheet listing that place's events,
  and tap one to open the event page.
- `.map-screen` uses `isolation: isolate` so Leaflet's high z-index layers stay inside the map and
  menus/sheets (e.g. "Viewing as") open on top of it (owner found the menu hidden behind the map).
- OSM's free tile server is fine for a demo. A real launch with heavy use needs its own or
  a paid tile provider (OSM tile usage policy).
- Cloud workspace: a personal environment "community-cool" allows tile.openstreetmap.org and
  nominatim.openstreetmap.org, so Claude can screenshot the map and look up places. (It also still allows the
  Wikimedia and Unsplash hosts from the old photo work; the app no longer uses them.)

### Check-in (src/points.ts, components/CheckInSheet.tsx, screens/CheckInScreen.tsx)
- All points rules are plain functions in `src/points.ts` (checkIn, settleStay, enterHostCode,
  checkOut, skipAhead, award with the daily max). Every award is written to a ledger.
- Location: "Pretend I'm there" (default, works anywhere, for meetings) or "Real GPS"
  (must be within the radius + up to 100 m of GPS accuracy). Location is checked **once, at check-in, never
  after** (owner, Phase 1.5 fixes: no "left the area" detection).
- Only during event hours; one check-in per event. Stay bonus counts automatically every
  few seconds, stops at check-out or when the event ends.
- Demo-only helpers (yellow, dashed): "skip ahead 15 min" and "peek at the host's screen".
- Host code: 4 digits, changes every minute, made from the event id + the current minute
  (the host's Live code screen in Step 9 must use `hostCodeFor`). Last minute's code still works.
- The two live events last long enough to earn the full +60 stay bonus.
- "Checked in!" celebration with confetti at check-in, then "Points locked in!" after 10 minutes
  (`components/Burst.tsx`, triggered by `celebrate()`).
- Meeting demo path: Check in tab → Hoops Night (countdown, +50 waiting) → peek + enter code (+25 waiting) →
  skip ahead ×3 (locks in, +30) = 105 → Sticker Lab → skip ahead until the 200 daily max.

### Points, levels & Me tab (src/points.ts, screens/MeScreen.tsx)
- `levelFor(lifetime)` gives level, progress and points to next (tested). Spending only lowers
  the wallet, never lifetime points, so the level never goes down (tested).
- Teen header shows a lime points chip (the teen's **points**, i.e. the spendable balance) that opens **Me → Rewards**.
- Level-up celebration (`components/LevelUp.tsx`) appears ~1.5 s after the points pop when the
  level rises. 8 hexagon level badges (`components/LevelBadge.tsx`), colors climb cool → gold.
- Me tab (minimal profile), in 3 tabs since the simplify pass: **Progress** = small avatar ring (preset avatar, no
  photos of kids; unlockable styles/colors/frames, see Phase 2) with "Jordan R." (first name + last initial only),
  level, points to next and lifetime beside it; streak; counts (events, minutes out, host codes); season card; your
  plans; level ladder (current + next, "See all 8 levels"). **Rewards** = your points + Store button, event and season
  prizes, badges, recent points (shows "(daily max)" when capped). **Settings** = notifications, privacy notes
  ("approved by your parent", "only you and your parent see this page"), demo helpers.
- Demo helper: "add a past week of activity (+350 pts)" (`addPastWeek` in `src/progress.ts`, tested): adds 3 sample
  visits (Hoops Night, Sticker Lab, Sheehan Park Trail Walk = 135+100+115) in the week before the earliest
  activity, marked "(sample)" in history. Never touches today's daily max. Pressing it twice after a real
  check-in shows a level-up, a 3-week streak and new badges. (`demoBoost` still exists, tests only.)
- **Weekly streak** (Phase 1, owner asked: weekly, not daily): at least one check-in in a Monday–Sunday week.
  `weeklyStreak` (tested) gives count, best, this-week-done and the last 6 weeks. A streak isn't lost until a
  whole week is missed. `components/StreakCard.tsx` on Me → Progress (with week strip) and on Check in (compact).
- **Badges** (`badgesFor`, tested), 6 of them: First check-in, Code cracker, Explorer (3 kinds of events),
  On a roll (3-week streak), Stayed till the end (full +60), First prize. Flat ring + icon
  (`components/BadgeArt.tsx`), grey when locked, progress bar for Explorer/On a roll. A "Badge unlocked!" card
  (`components/BadgePop.tsx`) pops up ~2.4 s after earning (only for badges earned while the app is open).
  Visits, streak and badges all come from the points ledger (`src/useProgress.ts`).
- **Points history** (`components/PointsHistory.tsx`): Me → Rewards shows the latest 4; "See full history" lists every
  point earned and spent (Store), grouped by day, with what, time and place, "(daily max)" when capped.
  Each earning has "Something's wrong?" → reason chips → Send (saved in `demo.pointReports`, shown as
  "Sent… a grown-up on the Community Cool team will check"). Plus a general "Points missing from an event?".
- **Your plans** on Me → Progress: events the teen tapped "I'm going" on, with "Reminder 1 hour before" and a calendar button.

### I'm going → reminder + calendar (Phase 1)
- Tapping "I'm going" (event page or Discover) opens `components/GoingSheet.tsx`: "You're going!", "We'll remind
  you 1 hour before (time)", Add to calendar: **Phone calendar** (.ics file with a 1-hour alarm; works with
  Apple/Outlook/most phones) and **Google Calendar** (link). Formats in `src/calendar.ts` (RFC 5545 VEVENT+VALARM;
  Google `calendar/render?action=TEMPLATE`), tested.
- Reminders are **sample notifications** inside the app (`components/PhoneNotice.tsx`, phone-style banner,
  "now · sample"); tapping one opens the event. One pops up by itself when an event the teen is going to is
  less than 1 hour away (once per event, `demo.remindersShown`). Demo buttons show one right away.
  The demo sends no real push notifications (that needs an app/server later).
- The event page shows "Reminder set · Add to calendar" after "You're going" to reopen the sheet.
- Every tab change scrolls to the top.
- "Checked in" / "here now" and "going" numbers come from `src/counts.ts`: the sample count plus the
  demo teen (and Mia) while their check-in is active, so checking in adds 1 everywhere (owner asked).

### Phase 1.5 (owner decisions, Dec 2026)
- **Auto check-out** (`src/checkout.ts`, `autoCheckOut`/`checkOut(..., reason)` in points.ts, tested): kids are checked
  out automatically **only when the event ends** (checked every 5 s; check-out time = the event's end, never later), or
  when they tap **Check out** (optional). Reason is recorded (`ended` / `manual`). **Fix (owner tested Phase 1.5):** the
  first version also checked kids out when real GPS saw them "leave the area"; that needed ongoing tracking and
  contradicted "just once, never tracked", so it was removed (no `watchPosition` anywhere). "Here now" counts drop
  right away (counts use active check-ins). Mia (chaperone) is auto-checked out too. Demo helper on the check-in
  sheet: **"Demo: pretend the event just ended"**.
- **Check-out alerts** for parents (`noteCheckOut` in family.ts, tested; `components/LeftAlerts.tsx`): off by default;
  the parent ticks **Alert me when Jordan checks out** (My kids, after approval). Every check-out then sends a
  sample phone notification, worded exactly **"Jordan checked out of [event] at [time]"** (owner's wording; place
  name underneath) and is listed under the setting. Only event name + time, never a map.
- **10-minute lock-in, no drive-by points** (owner, Phase 1.5 fixes; `rules.lockInMinutes` = 10; `lockIn`,
  `lockInLeft`, `pendingPoints` in points.ts, tested): check-in points (base, follow-through, host code) are only
  *waiting* at check-in and are paid after 10 minutes at the event; the **first-X prize code** is handed out at the
  same moment (`claimLocked` in checkout.ts). The check-in sheet shows **"Stay 10 min to lock in your points"** with
  an mm:ss countdown and "+60 waiting · plus your prize code"; the receipt marks waiting amounts. Check out (or the
  event ends) before 10 minutes → the waiting points are dropped ("no points this time"). "Skip ahead 15 min"
  locks in at once for meetings. Old saved check-ins (before this rule) count as locked.
- **Location primer** (`CheckInSheet`): before the phone's location pop-up, a friendly screen: "We only check your
  location when you tap Check in" (just once, never tracked in the background, you can say no). Shown on the first
  check-in (`demo.locationPrimed`; Reset demo shows it again). Buttons: **OK, check my location** / **Use the host's
  code instead**. If location is denied or unavailable (`LocationError` in geo.ts), the sheet switches to the
  **host code** check-in (`checkInWithCode`, tested): the code proves you're there, so you get the check-in +
  the host-code bonus. Too far away is still a plain "Can't check in yet".
- **Follow-through bonus** (`rules.followThroughBonus` = 10, tested): checking in to an event you tapped "I'm going"
  on gives +10 (counts toward the daily max). **No penalty** for not showing up. The I'm going sheet says both;
  history and the check-in receipt show "Follow-through bonus".
- **Photos**: every host photo has **all faces blurred automatically before posting** (host sees "Blurring faces
  automatically…", button "Blur faces & post"; event-page photos carry a "Faces blurred" tag). Rules: wide shots,
  hands and the activity only, never close-ups. **One-tap removal**: any parent taps **Remove this photo** (Photos
  tab, or on the event page when viewing as Parent) → hidden for everyone at once; saying why is optional afterwards
  (`NO_REASON`, `addRemovalReason`, tested). Parent photo settings stay as an extra layer.
  Demo honesty: the sample shots are drawings with no faces, so the blur step is shown, not real. A real app must
  run face detection + blurring on the photo before upload (on the phone or the server). (Host cover photos no
  longer exist: since Dec 12 2026 covers are always designed.)
- **Spots & first-arrival prizes** (`src/eventExtras.ts`, tested; `components/EventExtras.tsx`): optional per event.
  `capacity` → "12 spots left" / "1 spot left" / "Full", counted from "I'm going"; when full, new "I'm going" taps
  are refused (button greyed out: "Full · no spots left"); people already going keep their spot; check-in itself is
  not blocked. **The going count never exceeds the limit** (Video Game Tournament had 34 going with a limit of 32;
  fixed to 32, and a test checks every sample event). `firstPrize { count, prize, claimed }` → "First 25 to check in
  get a free sports drink · 2 left"; after the 10-minute lock-in the check-in hands one out while any are left (once per event, with a code like CC-28CV to show the host), listed
  under **Event prizes** on Me → Rewards. Samples: Hoops (#24 of 25 free sports drink), Sticker Lab (20 spots, prizes all given
  out), Robotics (12 spots left), Teen Cooking (1 left), Video Game Tournament (Full; arcade tokens), Book Club
  (free slice). Sponsor prizes say "(sample sponsor)".
- **Other fixes from the owner's test:** the "I want to go!" reaction (confusing next to the I'm going button) is now
  🤩; the "+10 follow-through bonus" sentence in the You're going sheet is one normal line of text (it had split into
  3 columns); Hoops Night's photo is now an empty basketball gym (it was a volleyball court; see Demo photos).
- Tests: `tests/e2e/phase15.cjs` walks all of this (it fast-forwards the page clock to check the 10-minute lock-in
  and event-end check-out).
  Older checks tap through the new location screen with `passPrimer` (tests/e2e/phone.cjs).

### Phase 2: the social energy (owner, Dec 2026: "simple, polished, not overwhelming")
- **School vs school weekly challenge** (`src/schoolChallenge.ts`, tested; `components/SchoolChallenge.tsx`):
  the 3 middle schools (Central Heights, Patrick Marsh, Prairie View) and 2 high schools (East, West) from the
  district site / Wikipedia (Dec 2026), listed in `community/sun-prairie.ts` `schools`. **Ranked by the share of each
  school's app users who checked in at least once this week**, not raw totals (fair to small schools; tested).
  Weeks run Monday–Sunday and reset Monday 12 AM. App-user counts and weekly rates are **made-up samples** that grow
  through the week and vary week to week (so different schools win); a real app gets them from the server. The demo
  teen (Jordan, sample school Prairie View, `data/family.ts`) adds 1 to their own school once points lock in at an
  event this week. Small tile on Explore (own league: school · rank, mini bar chart, "17% in · resets Mon") → full table
  (rank, bar, "68 of 410 app users checked in", %, "your school", last week's winner). School totals only, no names.
- **I'm bored** (`src/bored.ts`, tested; `components/BoredSheet.tsx`): button next to Discover on Explore (teens).
  Events on now or starting in the next 2 hours, **closest first**; if none, the next 3 upcoming events.
  **Decision:** "closest" is measured from the teen's school, not the phone's location, because the app promises it
  checks location only when you tap Check in (the sheet says so).
- **Unlockable avatars** (`src/avatars.ts`, tested; `components/Avatar.tsx` draws them in SVG;
  `components/AvatarPicker.tsx`): avatar = **style** (Initial, Outline, Orbit, Pixel, Wave, Prism, Spark) +
  **color** (11 two-tone gradients) + **frame** (None, Ring, Dashed, Neon, Stars, Hexagon, Legend, Frost).
  Rookie starts with 2 styles, 3 colors, 2 frames; the rest unlock level by level up to Local Legend (Gold + Legend
  frame). Season items (Frost frame, Aurora color) come from the Winter reward track. Locked items are shown dimmed
  with a lock + "Lv 5"; tapping one says how to unlock it. The Level up card lists what's new for the avatar.
  Saved as `demo.avatarLook`; `usableLook` falls back to starter parts if something is locked again (e.g. after Reset).
- **Nudges** (`src/nudges.ts`, tested; `src/useNudges.ts` sends them; `components/NudgeCard.tsx` on Me → Settings,
  `components/NudgeSettings.tsx` for parents): kinds = Reminders for plans (the existing 1-hour "I'm going"
  reminder), **Popular events** ("30+ people are going to [event] tomorrow", 20+ going, never a full event),
  **Weekly roundup** (Mon–Wed: "11 events near you this week: basketball, stickers, build & more"), **Streak**
  (Thu–Sun when the streak is at risk: "1 event this week keeps your streak alive"). Rules: **max 1 nudge a day**
  (plan reminders the teen asked for don't use it up), **none during school hours or after 9 PM** (until 7 AM),
  a reminder in quiet hours waits until they end, never the same nudge twice. **Parents turn each kind on/off**
  (My kids → "Notifications Jordan can get"); the teen sees which are on and "Turned off by your parent".
  School hours = 7:30 AM–3:30 PM weekdays (`quietHours` in the community file), from an undated district bell-times
  comparison (MS 7:40–2:56, East 8:00–3:22): **confirm with the district before launch**; school holidays not handled.
  Demo: automatic nudges start 1 minute after the app opens (not on top of the first tap); "Demo: show" buttons on Me → Settings
  preview each kind without using up the day's nudge. Automated test browsers skip automatic nudges unless
  localStorage `cc-auto-nudges` = `on`.
- **Seasons** (`src/season.ts`, tested; season data in `src/seasons/winter.ts`; `components/SeasonCard.tsx`,
  `RecapCard.tsx`, `src/useSeason.ts`): **Winter Season, Dec 1 – Feb 28** (decision: meteorological winter).
  Own look (icy blue → violet on deep navy, snow speckles) passed as CSS variables from the season file. **Season
  progress** = points earned since the season started (spending doesn't lower it), shown as a bar "This season: 110",
  not as a separate kind of points. **Reward track, 6 steps:** 100
  Frost avatar frame · 250 Aurora avatar color · 450 free hot cocoa (Morning Mug Café, sample sponsor) · 700 winter
  sticker sheet (Library) · 1,000 1-hour arcade pass (Pixel Plaza, sample sponsor) · 1,400 Community Cool beanie
  (Community Ed) + gold stamp on the recap. Pickup steps have **Claim** → a CC-XXXX code. **Winter badges (5):**
  First Frost, Snow Day (weekend event), Warm-Up (5 events), Winter Wanderer (4 places), Polar Streak (4 weeks).
  **"Your Winter in Sun Prairie" recap**: a phone-shaped 9:16 card (events, points, winter badges, hours/minutes
  out, places, best streak, reward step) with the avatar but **no name** (safe to screenshot and share). Opens in the
  season's last 7 days; before that "Demo: preview". Explore shows a small season tile; Me → Progress has the season card.
  **Next season:** copy `seasons/winter.ts` (dates, look, badges, track), point `currentSeason` in `season.ts` at it.
- "Minutes out" on Me and the recap now include the sample past weeks (worked out from their stay bonus).

### Phase 2 fixes + simplify pass (owner tested Phase 2, Dec 2026)
- **Stale check-ins fixed.** Sample event times are placed relative to the clock, so a check-in from 90 minutes earlier
  kept running (it came back to +40 stay bonus, "Stayed till the end" and 103 minutes out). Now each check-in **saves its
  real end time when it starts** (`CheckIn.endsAt`, `endOf()` in points.ts, tested) and is checked out at that time no
  matter how sample times move. On opening the app, any check-in whose saved end has passed is closed right away (the
  auto check-out runs once on start, then every 5 s), even if its event is no longer listed.
- **Explore is shorter at the top:** Discover and I'm bored are one compact row ("Swipe through events" / "Next 2 hours");
  the season pill and School Challenge card became **one row of two small tiles placed after the first day of events**
  (`.explore-extras`: `SeasonMini` → Me → Progress, scrolled to the season card; `ChallengeMini` → the full table).
  The **"Waiting for your parent to approve" banner has an X** in the demo (`demo.approvalBannerHidden`; Reset brings it back).
- **Me has 3 tabs at the top** (`MeTab`, the choice lives in App so other screens can open a tab):
  **Progress** (avatar + level card, streak, events/minutes/codes, season card with track + recap, your plans, levels),
  **Rewards** (your points + Store, event prizes, claimed season prize codes, badges + winter badges, recent points +
  full history), **Settings** (notifications, privacy, demo helpers). Points chip → Rewards, Badge pop-up
  "See" → Rewards, season tile → Progress.
- **One points number for teens:** "points" everywhere (chip, Rewards "Your points", Store "Your points"). The season is a
  progress bar ("This season: 110"), not its own kind of points. "Lifetime" appears only inside the level card
  ("Lifetime: N pts · your level never goes down"). The recap says "points earned".
- **Confirmed decisions (owner):** "I'm bored" distance is measured from the teen's school (keep); school hours
  7:30 AM–3:30 PM are a placeholder (see Pre-launch list); plan reminders the teen asked for don't count toward the
  1-a-day nudge limit; Winter Season runs Dec 1–Feb 28.

### Compact-mode pass (owner tested the simplify pass, Dec 2026)
- **Bug fixed:** the season line on Me → Progress read "This season: 0100 more to Frost avatar frame" and the bar was
  invisible (no styles existed for that line). Now: "This season: 350", a visible gradient bar, then "100 more to Free
  hot cocoa" on its own line (`.sc-progress` CSS; the check measures the bar's height).
- **Explore:** no "What's happening in Sun Prairie" headline (kept for screen readers only; the header says Sun Prairie).
  **Live events appear only in the Happening now carousel**, not again in the Today list. Smaller carousel cards
  (64% wide, 16:9) so the day list starts on the first screen. Categories moved behind the **Filter** button, in the same
  row as the days. Approval banner is one slim line: "Waiting for parent approval · demo still works", **Parent view**, X.
  Logo never wraps.
- **Me header:** small 76 px avatar ring with name, level, "N pts to next" and lifetime beside it (not a big centered block).
- **Level ladder:** shows only the current and next level; **See all 8 levels** expands it (Show less collapses).

### Polish: away popup + collapsed reward track (owner, Dec 12 2026)
- **"While you were away"**: when the app opens (or comes back from the background) and settles points for a check-in
  whose saved end time had already passed, the popup says **"While you were away"** with **"+N from [event]"** under it
  (one popup per event) instead of a bare "+30 Stay bonus". N is everything that check-in paid at that moment (waiting
  check-in points that lock in + stay bonus), so it can be more than the stay bonus alone. Rule: `endedWhileAway` in
  points.ts (tested): the end passed more than 15 s ago (`AWAY_MS`; the app checks every 5 s, so an end it saw live is
  never "away"). `autoCheckOut` now also returns the points per event. Longer popup text stays up 3.2 s instead of 1.9 s.
- **Reward track (compact)**: the Winter Season card on Me → Progress shows only the **next reward** (the last one once
  the track is done) and "2 of 6"; **See all 6** expands it, **Show less** collapses it (same pattern as Levels).
  Decision: a pickup reward that's reached but **not claimed yet** also stays visible when collapsed, so its Claim button
  is never hidden.

### Store (src/data/prizes.ts, src/store.ts, screens/StoreScreen.tsx, components/Ticket.tsx)
- 13 sample prizes from the schools, Library, Community Ed, Parks & Rec and 6 **made-up** sponsors
  (Prairie Slice Pizza, Scoop Shack, Pixel Plaza Arcade, Sunny Side Smoothies, Morning Mug Café,
  Bolt Bikes & Boards). Names were checked (Dec 2026) not to match real Sun Prairie businesses.
  Sponsor prizes carry a "sample sponsor" label.
- Redeem rules (`store.ts`, tested): spends the wallet only (level stays), stock, per-teen limit
  (game tickets, Community Ed class: 1), sold out (spirit tee is stock 0 on purpose to show it).
- Two kinds: **Pickup** (big code like CC-3FU2, show staff) and **QR coupon** (QR + code, live
  ticking clock so a screenshot can't be passed around, good 30 days, one use).
  Demo payload only; a real launch needs signed single-use codes checked by a server.
- Demo helpers: "staff marks it picked up" / "the business scans it" → marked used.
- Confirm step before spending ("Your level stays the same"), then a "Redeemed!" celebration.

### Parent view (screens/KidsScreen.tsx, PhotosScreen.tsx, src/family.ts, data/family.ts)
- Sample family: Jordan R. (8th grade, own account) and Mia R. (4th grade, no account).
  Own accounts start at grade 6 (`OWN_ACCOUNT_FROM_GRADE`).
- **Approval:** the demo starts with Jordan's account "waiting for parent approval". The teen
  view shows a slim blue banner with "Parent view" (and an X to hide it), but still works so meetings aren't blocked.
  The parent sees what Jordan can do and what the app never does, ticks "I'm the parent or
  guardian", then Approve (or Not now). After approval: level, points, recent check-ins,
  plans to go, prizes.
- **Photo setting** per kid: Wide group shots OK / Only from behind or far away / No photos.
  Teen's check-in shows a badge (e.g. "No photos please") the host can see; never the name.
  The host's Live code screen and photo posting show a count ("4 here asked for no photos").
- **Photo removal:** Photos tab lists host photos; "Ask to remove" → reason → hidden for
  everyone right away (status `pending`), event page says "1 photo hidden after a parent asked".
  The Safety tab reviews these (keep removed / put it back).
- **Chaperone mode (Mia):** parent checks in on their phone; points (and stay bonus) go to
  `demo.mia`, a separate points record with its own daily max. Only events whose grades include
  the child (`gradesAllow`, tested): "All ages" yes, "Grades 6–12" no.
- Parent's Events tab reuses Explore. On the event page, parents don't get Check in / I'm going;
  they see "Check in with Mia" (when allowed) and whether Jordan tapped "I'm going".

### Designed covers + school name (owner, Dec 12 2026)
- Event covers: see "Event covers" under Sample data (no stock photos, category color + pattern + icon, Pick a look).
  Removed: `src/data/photoLibrary.ts`, `public/photos/`, `components/PhotoCredits.tsx`, `src/photoUpload.ts`, the
  `photo` field on events/submissions, the Photo credits links (event page, Viewing as menu, Me → Settings).
- **School name on Me → Progress**: under the teen's name, "Prairie View Middle School" (school icon, sky blue, `›`).
  Name checked on the web (school directory listings, Dec 2026: Prairie View Middle School, grades 6–8, Sun Prairie
  Area School District). Shown as the School Challenge name + " School" (`SchoolLink` in
  `components/SchoolChallenge.tsx`). Tapping it opens the existing **School Challenge** table; no separate school
  hub yet (owner).

### Owner fixes: header, holidays, leagues (owner, Dec 12 2026)
- **Solid header**: the top header (logo, points pill, Viewing as) has a solid background (`--bg`, no see-through
  blur), so scrolled content never shows through. Same height for every role: a page rule for the Host screen
  (`.host`) was also matching the "Viewing as" chip (class `viewing host`) and made the Host header 12 px taller; it's
  now `.host:not(.viewing)`. Checked by `tests/e2e/header.cjs` on all 13 tabs.
- **No sample events on holidays**: Dec 24, Dec 25, Dec 31, Jan 1 (`HOLIDAYS` in `src/dates.ts`). Because sample
  dates are "days from today", any sample event (and sample approval request) that lands on one moves to the nearest
  ordinary day (`ordinaryDay`, tested for every day of a year): Dec 24 → Dec 23, Dec 25 → Dec 26, Dec 31 → Dec 30,
  Jan 1 → Jan 2; never to today or earlier. Seen Dec 12 2026: Wetmore Park Kickball (Thu Dec 24) → Wed Dec 23, Art
  Camp Day: Comics & Zines (Fri Dec 25) → Sat Dec 26. A host's own submitted event keeps the day they picked.
- **School Challenge leagues**: Middle School (Prairie View, Central Heights, Patrick Marsh) and High School (East
  High, West High), still ranked by share. `leagues` + each school's `league` in `community/sun-prairie.ts`;
  `leagueOf`, `schoolsIn`, `activeLeagues` in `src/schoolChallenge.ts` (tested, including a pretend 3rd league).
  Each user sees their own league by default (Jordan: Middle). The sheet has a small **Middle / High** toggle beside
  the heading (only leagues that have schools are offered); the table, "N League" line and "Last week: … won" line
  follow the league shown; the "count for your school" line only shows in your own league. The Explore tile
  ("Prairie View · 2nd") and the Me school link use the user's own league.
- **Sample standings** (owner, Dec 12 2026): Prairie View is always a close **2nd** in the Middle School league, about
  2 points behind the leader, and another middle school wins "last week", so the demo shows Jordan's school chasing
  the lead. Done with `sampleTrail: 0.02` on the school (sample data only; tested over 20 weeks). Sample numbers are now seeded by the
  school's id, so a school's numbers don't depend on which table it's in.

### Subtle fixes (owner, Dec 12 2026; standing rule: subtle changes only)
- **Standing rule** (top of CLAUDE.md design rules): subtle changes only; keep the existing look, layout and wording
  unless the owner asks for a big change. When in doubt, do less and ask.
- **LIVE corner**: every cover template keeps a text-free zone in its top-right corner the size of the LIVE badge plus
  padding (`--lz-w` in `covers.css`); pattern under it is fine. Text only moved/shortened where it collided: Open Gym
  tape now reads "BASKETBALL · ALL LEVELS" (dropped "· FREE"), scoreboard HOME tag sits next to the sport name,
  editorial top row and gig title keep clear. `livecorner.cjs` checks every event × 3 looks at Happening-now size.
- **Points popup**: about 65% of the old size, on its own solid card with a soft shadow/glow and a light dim behind.
  Popups take turns (queue in `Burst.tsx`). Wording: before 10 min "+25 added · locks in at 10 min"; at lock-in
  "Points locked in! +N" (real total); a host code after 10 min "+25 locked in" (one popup, `enterHostCode` locks
  first). Nothing says "saved" any more. Points lock at 10 min with or without a code, on both check-in paths
  (`popup.cjs`). Receipt rows say "+50 · locks in at 10 min" (owner, Dec 12 2026).
- **Wording after a check-out** (owner, Dec 12 2026): the event page's second button says "Checked out · see
  points"; the checked-out summary says "Check in again while it's on to keep earning stay bonus." and only says
  "Your stay bonus is final." once the event has ended (real clock or the demo "event just ended" button).
  Checked out with the stay bonus already at +60: "Max stay bonus reached. Nice!". "(+50 waiting)" on the total line
  stays as it is (owner). "· FREE" stays off the Open Gym strip (the page says Free).
- **Swipe down to close** any bottom sheet (`src/sheetDrag.ts`, installed once in App): drag the handle or top 44 px
  (or content that's scrolled to the top); closes past 1/3 of its height or on a quick flick, else snaps back.
  Tap outside still closes. `swipe.cjs`.
- **Check in again**: after a check-out, while the event is live, the event page shows **Check in again** (normal
  check-in: location or host code). Not locked yet → the 10-minute timer starts from 0. Already locked → points stay;
  check-in points, follow-through and host-code bonus are never given twice per event; the stay bonus continues
  (`priorMin` on the check-in) and still caps at +60. Unit tests in `tests/points.test.ts`, `checkinagain.cjs`.
- **iPhone notch**: the event page top row (back, LIVE, category) and cover move down by
  `env(safe-area-inset-top)` (0 on phones without a notch). Other top rows already used `max(12px, env(...))`.
  `safearea.cjs` emulates a Dynamic Island (59 px), a notch in Home Screen mode (47 px) and no notch.

### Branding pass (owner, Dec 16 2026; rules in CLAUDE.md "Brand")
- **App icon**: lime map pin with a near-black bolt on the purple→pink tile, full-bleed (the old icon had a black
  frame that showed as a black box on the home screen). All icons come from `scripts/make-icons.cjs`. The favicon's
  pin is drawn 20% bigger than the app icon's so the bolt still reads at 16px. Icon links carry `?v=2` so phones
  fetch the new one (iOS may still need the home-screen icon removed and added again).
- **Opening pop** (`index.html`, inline so it shows before the app loads; the app loads behind it): see CLAUDE.md.
- **Header gap**: on phones up to 420px wide the wordmark is 16.5px (was 18px); the points pill is slightly narrower
  (padding 9px, 15px text). At 375px with 1,200 pts there are ~9px between "Cool" and the pill; same header height.
  (A 5-digit total like 12,000 would still be tight at 375px.)
- **Computer side panel**: "Cool" is solid lime like the header (was a yellow→pink gradient).
- **Link preview**: Open Graph + Twitter tags in `index.html`, image `public/og-image.png` (absolute URL).

### Kid & parent batch (owner, Dec 17 2026; full rules in CLAUDE.md "Kid & parent rules")
- Prizes: `src/eventExtras.ts` (`prizeCoversEveryone`, `prizeLabel`); sample data checked by `tests/eventExtras.test.ts`.
  Removed: first-X prizes, prize codes for event prizes, Me → "Event prizes".
- Plans: `src/plans.ts` (pure rules: reminders, "Still going?", waitlist, no-shows, "new one posted") + `src/going.ts`
  (actions) + `src/useNudges.ts` (the automatic check). Demo state `VERSION` 3.
- Notifications settings: `components/NudgeCard.tsx` (Me → Settings, `#notif-settings`); parent switches in
  `NudgeSettings.tsx`. Notifications show as in-app banners (`src/notice.ts`).
- Photos: Report on the event page (`family.ts requestRemoval`), `PhotosScreen.tsx` deleted, `PhotoSetting` is
  `group | back`.
- Back swipe: event pages live in the address (`#event-…`); other back-arrow pages use `src/useBackStep.ts`.
- Directions: `src/directions.ts`. Ages: `src/ages.ts`; filter row in `screens/Explore.tsx`.
- Checks: `tests/plans.test.ts`, `tests/ages.test.ts`, `tests/e2e/kidparent.cjs`.

### Host, approver & sponsor batch (owner, Dec 17 2026; full rules in CLAUDE.md)
- Roles: `src/roles.ts` adds `sponsor` (tab "My shop"). Sponsor numbers: `src/sponsor.ts` (seeded per month, under-5
  rule); screen `screens/SponsorScreen.tsx`. Scans and added stock are demo state (`sponsorScans`, `sponsorStockAdded`).
  The Store's own "Free single scoop" stock count is not linked to the sponsor's stock yet.
- Hosts belong to an organization (`data/hosts.ts orgId`); `approverFor(community, host)`. Sample events and waiting
  submissions follow that rule (checked in `tests/host.test.ts`). Marcus T. now belongs to the Children's Museum.
- New kind `other` (`data/categories.ts`, `kindName`), new activities futsal, pickleball, other (`scenes.ts`,
  `activityName`), `src/activities.ts` (`activitiesFor`, `fitsKind`), cover style `plain` (`covers.ts`, `covers.css`).
  "Elementary Gym Games" moved to Sports (kickball isn't an open-gym activity).
- Places: `registerPlaces` / `approvedPlaces` / `searchPlaces` in `data/places.ts`; new places live in demo state
  (`addedPlaces`, `approved: false` until an approver adds them) and sit at the city center on the map.
- Edits: `eventEdits`, `canceled`, `changeAlerts`, `inbox` in demo state (`VERSION` 4); `useEvents` applies edits and
  hides canceled events after that day; the App shows inbox notes to the teen or parent when their view is open.
- Photo reports: `admin.photoReviewer` (host's org first; Community Cool after 48 h or for an org's own posts).
- Checks: `tests/hostChanges.test.ts`, `tests/sponsor.test.ts`, `tests/covers.test.ts` (activities fit),
  `tests/e2e/hostsponsor.cjs`.

### Polish & My Shop batch (owner, Dec 18 2026; full rules in CLAUDE.md "Polish & My Shop")
- Central time: `src/tz.ts` (`wall`, `zoned`, `atTime`, `fmt…`, `centralStamp`); every screen and rule formats and
  counts days through it. `npm test` runs with `TZ=America/Chicago`; `tests/tz.test.ts` uses exact UTC moments.
- Swipe-back cause: the event page used the address in two ways (← went back one step only if the page had been
  opened in this visit, otherwise it erased the step), and Discover had no step of its own, so a swipe from Discover
  went to whatever step was behind Home. Now every full page pushes one numbered step (`useBackStep`, `pushStep`,
  `history.state.ccDepth`), ← always steps back, and a link-opened event gets Home underneath.
- Reminders: `skipPassed` marks reminders whose time already passed when they were switched on; previews carry
  `sample` ("Sample · this would arrive at …", `sampleLine` with quiet hours). `NudgeCard` and the event page use it.
- Going with Mia: `going.ts` (`who`, `plansOf`, `updatePlans`, `notifOnFor`, `answerNotif`), `miaPlans`,
  `parentNotif`, `parentNotifAsked` in demo state (`VERSION` 5). `useNudges` sends Mia-plan reminders and checks to the
  parent. `goingCount` adds both.
- Photo settings removed: `PhotoSettingPicker`, `photoSettings`, `photoAsks`, the check-in badge and host counts.
- Sponsor: tabs `stats` / `shop` (`roles.ts`); `SponsorStats`, `AllTime`, `MyShop` in `screens/SponsorScreen.tsx`;
  `sponsor.ts` adds `exact`, `reach` (elementary/middle/high), `visits`, `allMonths`, `JOINED` (July 2026),
  `ShopInfo` / `ShopPrize` (`sponsorShop`, `shopPrizes` in demo state). The Store's `scoop` prize is now the Kids'
  sundae (300 pts) and takes its stock from `shopPrizes`. Chart colors checked with the dataviz palette validator.
- Checks: `tests/tz.test.ts`, `tests/sponsor.test.ts`, `tests/plans.test.ts` (skipPassed), `tests/e2e/polish.cjs`.

### Here now counts (owner, Dec 18 2026)
- Every event seed's `checkedIn` is a realistic sample "here now" count (more for games and big community events,
  fewer for small library and Parks & Rec programs), never above its spot limit or its going count. Cardinals Girls
  Basketball (`girls-bball`): 27. Approved host submissions start with 6 (or their spot limit, if smaller).
- One number everywhere: `hereNow` (`src/counts.ts`) feeds the Happening now card, the Explore list, the event page,
  Discover and the host's My events, and each shows it only while the event is live (Central time).
  Checking in adds 1, checking out takes it back, "Check in again" reuses the same check-in (so only +1).
- Checks: `tests/hereNow.test.ts`, `tests/e2e/herenow.cjs`.

### Spanish and polish (owner, Dec 18 2026; full rules in CLAUDE.md "Spanish & polish")
- `src/i18n.ts`: `t()`, `tn()`, `useLang`, `setLang`, `setFormal`, `locale`, `fixEs`; Spanish in `src/i18n/`
  (`common`, `teenBrowse`, `teenPoints`, `parentShell`, `staff`, merged in `es.ts`; `eventBlurbs.ts` for descriptions).
  App re-renders (and remounts the screen) on a language change. Dates: `fmt` uses `es-US` and RAE "p. m." with
  no-break spaces so a time never splits across lines. `LanguagePicker` on Me → Settings and in the Viewing as menu.
- Welcome back: `isComeback`, `comebacks`, `canAddBreak`, `addBreak` (`src/progress.ts`), badge id `welcome` (×N when
  earned again; earned when the check-in's points lock in, like the other check-in badges).
- Counts: `checkedInTotal` (`src/counts.ts`) after the event; `fewer5`, `SMALL_NOTE` (`src/sponsor.ts`).
- Checks: `tests/i18n.test.ts` (every `t()` has Spanish, same Spanish across areas, placeholders, dates),
  `tests/progress.test.ts` (Welcome back), `tests/sponsor.test.ts`, `tests/e2e/spanish.cjs` (every view in Spanish:
  leftover English, overflow, wrapping vs English, screenshots `screenshots/es-*.png`).
- Later: a native speaker review of the Spanish; real automatic translation for host-written text (descriptions,
  photo captions) before launch.

### Host view (screens/HostEvents.tsx, SubmitScreen.tsx, LiveCodeScreen.tsx, components/PostPhotos.tsx)
- Sample host: Coach Dana M. ("Approved host · adult 18+"). Her events: Hoops Night (live), Futsal, Kickball.
- **My events:** her upcoming events with counts only (checked in, going, photos posted). Live ones
  get "Live code" and "Post photo". Below: "Sent for approval" with status (Waiting for <org>).
- **Submit:** title, kind (routes to that kind's approver, shown live: "Goes to Parks & Rec"),
  **Cover**: live preview of the category's designed cover + **Pick a look** (3 square tiles, Look 1–3; no photo
  upload since Dec 12 2026), plus an Activity (suggested from title, sets the tile word), place, day (next 14), start/end,
  who it's for, description, 3 promises (free & public, public place, photo rules). Errors listed
  if anything's missing. Saved to `demo.submissions` (status `pending`).
  Approved submissions become normal events everywhere (see Approver view).
- **Live code:** big 4-digit code from `hostCodeFor` (same as the teen's check), countdown ring to
  the next code, "Show it big for the room" (full-screen lime), checked-in/going counts, no-photo count.
- **Post photo:** "Shoot wide. No faces." rules, no-photo count, pick from 3 drawn sample shots
  (the demo never uses the real camera, so no real photos), caption from a preset list (no one can
  be named), 3 required ticks, then it appears first on the event page and in parents' Photos tab.

### Approver & Safety view (screens/QueueScreen.tsx, SafetyScreen.tsx, src/admin.ts)
- **All screens get events from `useEvents()`** (`src/useEvents.ts`): sample events + approved
  submissions (`toSeed`), minus taken-down events and events of paused hosts (`visible`).
  Host's own My events uses `includeHidden`.
- **To approve:** "Signed in as staff at <org>" + a demo org switcher (chips with pending counts).
  Each org sees only its own kinds (`queueFor`, tested; `decide` refuses other orgs, tested).
  Card: picture, when/where/grades, host + "approved host", description, host's promises.
  One tap Approve; Decline asks for a reason chip (the host sees it). "Decided" list below.
- The demo starts with 6 sample pending events, one per org (`data/samplePending.ts`), plus one
  sample parent photo request (Sticker Lab photo, hidden at start).
- **Safety** (shared by all orgs): photo removal requests (Keep it removed / Put it back),
  remove any photo posted today, take down / restore events, pause / un-pause accounts
  (sample teens show name, last initial, grade only). Destructive actions ask to confirm.
  Everything is written to an **Action log** (`demo.audit`), with who and when.
- Pause effects: paused teen gets a banner and check-ins are blocked; parent card says so.
  Paused host: banner, events hidden from teens/parents, no Live code / Post photo / Submit.

### Step 11 polish
- `DEMO-SCRIPT.md`: before-the-meeting checklist, a 5-minute core story, add-ons for the district,
  the city and sponsors, answers to likely questions. `tests/e2e/step11.cjs` follows it tap by tap
  (pass the live URL as an argument to test the live site).
- App icon (lime bolt on violet→pink, `public/favicon.svg` + PNGs) and `manifest.webmanifest`,
  so "Add to Home Screen" opens it full-screen like an app.
- Wide screens (laptop/projector, ≥1000px): a QR code to the live link beside the app
  (`components/DeskNote.tsx`) so people in the room can scan it.

### Starting rules (src/rules.ts)
Base 50 pts per check-in · check-in points lock in after 10 min at the event · +10 per 15 min stayed, max +60 ·
host code +25 · follow-through +10 ·
daily max 200 · one check-in per event · within 150 m during event hours.
8 levels from Rookie to Local Legend. Level (lifetime points) never goes down;
the spendable balance is shown to teens simply as "points".
