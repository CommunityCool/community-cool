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
- **Opening**: X-style pop in `index.html`: the icon (96px) centered on near-black, hold ~800ms, dip to 85%, zoom to
  15x while fading; about 1.3 seconds in all (owner, Dec 17 2026: logo holds half a second longer). Only on a fresh open (per-session flag), never on tab or role
  changes; tap to skip; Reduce Motion gets a 150ms fade; phone view only (not on the computer view with the QR panel).
  Test browsers skip it unless localStorage `cc-splash` = `on` (`tests/e2e/brand.cjs`).
- **Tagline** for link previews: "Find events. Check in. Earn prizes."

## Kid & parent rules (owner, Dec 17 2026)
- **Prizes only when everyone gets one.** An event prize needs a set limit, and the prize count must cover the full
  limit; events with no limit can't offer a physical prize. Never "first 25" or "X left" for event prizes. Wording:
  "Prize for everyone who checks in: free sports drink" (plus the sponsor's name if there is one).
- **Giveaways at an event are for every kid there, app or not.** Points, badges, School Challenge credit and Store
  prizes are app-only (said on Check in → "How points work").
- **"Going" on limited events**: on the event day a "Still going?" check (Yes / Can't make it). "Can't make it", or
  no answer by 2 hours before the start, gives the spot back. Full events show "Join waitlist"; a freed spot goes to
  the next kid automatically, with a notification. Quiet no-show rule: after 2 no-shows at limited events, that kid
  confirms a day ahead; only that kid sees why, no shaming. Events without a limit never ask.
- **Notifications: only three kinds**: (a) reminders for events you're going to, the evening before (7 PM) and 1 hour
  before; (b) "Still going?" checks; (c) "New one posted" for kinds of events you've checked into, on/off per kind,
  at most about one a week. Parents get the same event reminders for events their kid is going to. Settings: Me →
  Settings → Notifications (one switch + the three kinds); the parent can switch kinds off. No quiet-hours change.
- **Asking permission**: never on first open; right after the first "I'm going" tap, with a short friendly prompt
  ("Want a reminder before events?"), then the phone's own question. On iPhone, web push only works for a web app
  added to the Home Screen (iOS/iPadOS 16.4+), and the permission request must come from a tap
  ([WebKit](https://webkit.org/?p=13878), [Apple](https://developer.apple.com/documentation/usernotifications/sending-web-push-notifications-in-web-apps-and-browsers)).
  Not yet confirmed: whether, after "Don't Allow", the app can ever ask again or people must change it in Settings
  (no official Apple page found; check before launch), so the friendly prompt comes first and "Not now" never
  triggers the phone's question. The demo shows notifications as in-app banners styled like
  a phone notification.
- **Reminder button only when notifications are off**: "Remind me day of", plus "Remind me the day before" when the
  event isn't today; tapping one shows "Turn on notifications to get reminders for every event automatically" with a
  button to the Notifications setting. Reminder words always come from the real date and time ("tonight at 7:15
  PM", "tomorrow at…"). Taking back "I'm going" clears every reminder and answer for that event.
- **Photos**: only approved hosts post; every face is blurred or covered with an emoji before posting (no parent
  approval step); keep the "Faces blurred" label. Photos only on the event page (no parent Photos tab). Everyone
  (teens and parents) can tap **Report**: the photo is hidden at once with "Hidden while the Community Cool team
  reviews it." and "Reviewed by the Community Cool team". **No photo settings at all** (owner, Dec 18 2026): no "no
  photos" and no "photos from behind only", anywhere (parent, teen or host). In their place: "Every face is blurred
  automatically, and anyone can report a photo."
- **Back swipe**: every back-arrow page is exactly ONE step in the browser history (event pages: `#event-…`; Discover,
  Points history, the host's edit page, the sponsor's All time: `src/useBackStep.ts`, steps numbered `ccDepth`), so the
  phone's own swipe from the left edge goes back, in Safari and from the Home Screen. The ← always steps back (never
  adds or replaces a step); an event opened from a link gets Home put underneath; from Home a swipe has nothing left.
  `tests/e2e/polish.cjs` checks the owner's steps (Cardinals game → ← → Discover → swipe = Home).
  We don't add our own swipe: iPhone's edge swipe can't be turned off by a web page, so a second one would go back
  twice ([WebKit bug 149015](https://bugs.webkit.org/show_bug.cgi?id=149015)). Keep the ← arrow.
- **Directions open your own map app**: iPhone/iPad `maps://?daddr=<address>`, Android `geo:0,0?q=lat,lng(Name)`,
  computer Apple Maps on the web; the line reads "Directions · Google Maps · Waze", each a link (`src/directions.ts`).
- **Joining**: the teen types a parent's phone number; the parent gets a text with a link, makes an account and sees
  the request with the teen's name, school and grade. Or, together, the teen shows a 6-digit code. Demo only shows
  the wording (teen's "Waiting for parent approval" banner; "Sent from Jordan's phone to your number." on the parent's card).
- **Age tags**: "Grades K–5", "Grades 6–8", "Grades 9–12", "Grades 6–12", "All ages" (`src/ages.ts`), shown subtly on
  cards and the event page. "Who it's for" filter row (Elementary, Middle, High, All ages): a teen's feed defaults to
  their own level + all ages (K–5-only hidden); a chaperone parent (Mia, 4th grade) defaults to elementary + all ages.

## Polish & My Shop (owner, Dec 18 2026)
- **Sun Prairie time**: every event date and time is Central (America/Chicago), whatever zone the phone is in
  (`src/tz.ts`; the community file has `timeZone`). That includes reminder times, quiet hours, day chips, and "Add to
  calendar": the Google Calendar link carries Central wall times plus `ctz=America/Chicago`; the .ics file uses exact UTC
  times. Unit tests run with `TZ=America/Chicago`; test browsers follow their own zone unless localStorage `cc-tz` = `central`.
- **Teen banner**: "Waiting for parent approval · In the demo, you can still try everything." (code line kept).
- **Event page, two lines under "You're going"**: the bell line says what's really set: "No reminder · Set one",
  "Reminder: day of" / "Reminder: the day before", or "Reminders on · 1 hour before" (notifications on). The calendar
  line is always just "Add to calendar" (no checkmark, no "added" state).
- **Reminders are never sent late**: a reminder whose time already passed when it was switched on (notifications turned
  on, or "I'm going" tapped late) is skipped (`skipPassed`). Demo previews say so: "Sample · this would arrive at 6:15 PM"
  (quiet hours push the time later).
- **A spot off the waitlist** asks "Want a reminder before events?" if it's the first time going.
- **Directions line**: "Directions · Google Maps · Waze", each a link (Directions = Apple Maps on iPhone).
- **Explore list cards**: the gray row starts with the spelled-out age tag ("Grades 6–12", "All ages"), no category
  label: "Grades 6–12 · 18 going · 2 spots left · Prize".
- **"Going with Mia"** (parent, chaperone mode) on events Mia's grade allows: works like "I'm going" (counts toward
  going, in the parent's plans on My kids, the same reminder sheet and question on the parent's own switch, waitlist and
  "Still going?" for limited events). `going.ts` takes `who: 'teen' | 'mia'`; Mia's plans are `miaPlans` in the demo state.
- **Here now** (owner, Dec 18 2026): no live event ever shows "0 here now". Each sample event has a realistic count
  in `checkedIn` (Cardinals Girls Basketball: 27), never above its spot limit; the same `hereNow` number shows
  everywhere and only while the event is live; check-in +1, check-out −1, "Check in again" doesn't add a second.
- **Viewing as**: every role letter is centered in its circle.
- **Sponsor: two tabs, Stats and My shop.** "Fewer than 5" only for counts of 1–4 kids (kids reached, came in, with a
  parent, going); 0 shows as 0; events, items, visits and logo views are exact. "45 kids came into your shop · 17 with a parent" counts each
  kid once a month. "Your logo was seen 2,570 times by kids and parents." "Who you reached" bar: Elementary · Middle ·
  High (no parents), colors from the validated chart palette with a legend. **All time** (small button by the month
  arrows): its own page with ←, one line graph month by month since the sponsor joined (July 2026), switch: Kids
  reached · Came into your shop · Free items given · Visits (repeat visits count) · Logo seen; the total above; the current
  month marked "so far". **My shop**: shop card (initials, name, address, hours, Edit; "Kids see this on your prizes, so
  they know where and when to pick up."), big "Scan a prize code", "Prizes you offer" (name, where used, how many left,
  Edit = add stock; "Add a prize"), "Events you're sponsoring" (date, prizes set aside, kids going). The Store's
  Prairie Scoops prize is now the **Kids' sundae** (300 points, 8 in stock, shows the shop's address and hours); the free
  single scoop is for events it sponsors.

## Spanish & polish (owner, Dec 18 2026)
- **English / Español** for the whole app, every view. Me → Settings → **Language** (also in the demo's Viewing as menu,
  so every role can switch): saved on the device (localStorage `cc-lang`), applies at once without a reload. First open:
  Español if the phone's language is Spanish (`navigator.language` starts with `es`), else English.
- How: `t('English text')` in `src/i18n.ts`; the English is the key; Spanish in `src/i18n/*.ts` (one file per area).
  `{name}` placeholders, `tn()` for plurals. A Spanish entry may be `[tú, usted]`: **tú on teen screens, usted on
  parent, host, approver and sponsor screens** (App calls `setFormal` by role). Data stays English and is wrapped where
  shown. `tests/i18n.test.ts` fails if any `t('…')` has no Spanish; `tests/e2e/spanish.cjs` looks for leftover English
  and for overflow on every screen at phone size. New text must always come with its Spanish.
- Keep "Community Cool" and real names (places, schools, shops, people, organizations) and event titles as they are.
  Natural Spanish for Sun Prairie families (Mexican/US Spanish: "celular", "básquetbol", "botanas"). "Going with Mia" =
  "Voy con Mia". Spanish is longer: fix by tightening wording, never by changing layout.
- **Sample event descriptions** have Spanish written ahead of time (`src/i18n/eventBlurbs.ts`), shown with a small line
  "Traducido automáticamente · Ver original" (tap: the English; "Ver traducción" goes back). This previews real automatic
  translation later; no translation service in the demo. A host's own (edited or new) text shows as written.
- **Dates and times in Spanish**, still Central time: "jueves 17 de diciembre, 7:15 p. m." ("p. m." with a space, per the
  RAE: https://www.rae.es/dpd/post%20meridiem). `fmt` in `src/tz.ts` handles it.
- In Español only, under the setting: "Vista previa en español: aún no revisada por un hablante nativo."
- The opening animation has no words (logo only). Link-preview text (index.html meta tags) stays English.
- **Welcome back badge** ("¡Bienvenido de vuelta!"): a check-in after 2 or more whole weeks with no check-in (the weekly
  streak broke) earns it, with "Welcome back! Good to see you." at check-in (never mentions the missed weeks). Earned
  again on every later comeback (shows "×2"…). Demo helper on Me → Settings: "Demo: last event was 3 weeks ago" (only
  when nothing in the last 2 weeks), then check in at a live event. `isComeback` / `comebacks` in `src/progress.ts`.
- **Event page count**: while live it says "**here now**" (same number as the Happening now card); after the event ends,
  "**checked in**" (everyone who came). The host's My events card says "here now" too while live.
- **Small counts** (sponsor and host stats): 0 shows as 0; **1–4 kids show as "Fewer than 5"** (not "Under 5", which read
  like an age). The note reads "No kid names or photos · counts of 1–4 kids show as “Fewer than 5”" ("Totals only" is
  gone) and shows only where a small count can appear: sponsor Stats (one month's shop visits), My shop (one event's
  going), host My events (one event). Not on All time (every number there is large). `fewer5`, `SMALL_NOTE` in `src/sponsor.ts`.

## Host, approver & sponsor rules (owner, Dec 17 2026)
- **Roles in the real app**: people only see the roles they actually have, never grayed-out ones. Several roles show
  together, like "Parent · Host"; someone with one role gets no role menu at all. (The demo's "Viewing as" menu can
  switch to every role, including **Sponsor**, only because it's a demo.)
- **Sponsor view** (made-up shop **Prairie Scoops**, ice cream; `screens/SponsorScreen.tsx`, numbers in
  `src/sponsor.ts`): **Stats** tab with a month picker; kids reached (change vs last month), kids who came into your
  shop and how many with a parent, free items given (average per event), events sponsored (and how many upcoming),
  the logo line, "Who you reached", free scoops left with a "lasts about X" estimate, and **All time**. Scanning and
  stock live on **My shop** (details under Polish & My Shop above). Small counts: see "Spanish & polish" above. Future ideas (don't build yet): busiest days/times at the
  counter, which events brought the most visits, a printable monthly summary, comparing prizes.
- **Host prize option**: "Offering a prize" checkbox, then "What's the prize?", "How many?" and "Provided by" (Our
  organization, or a sponsor such as Prairie Scoops). The form now has a **Spot limit** field. The count must cover
  the full limit (warning in the same style as "Add a short description"); with no limit it explains that prizes
  need a set limit. Never "first X"; shows as "Prize for everyone who checks in: [item] (from [sponsor])".
- **Age dropdown** on the submit form: Grades 6–12, 6–8, 9–12, **K–5**, All ages.
- **Approval goes to the host's own organization's approver**, whatever kind of event it is (`hosts.ts orgId`,
  `hostRules.approverFor`). "Community Ed" is now **"Community Schools"** everywhere.
- **Growing lists**: kinds of events include **Other** (host types a short name); activities are a search box filtered
  by kind, plus "Other" (`src/activities.ts`); places are a searchable approved list plus **Add a new place** (name +
  address). Events at new places are flagged for the approver, who can add the place to the approved list.
- **Covers**: activity choices match the kind (open gym: basketball, volleyball, futsal, pickleball, Other). A kind +
  activity that doesn't fit, or "Other", gets the **plain cover** (category color, title, time). Decorative numbers
  only when they mean something (a race distance like 5K, a format like 3-on-3); no "No. 69".
- **Editing and canceling** (`src/hostChanges.ts`, `components/EditEventSheet.tsx`): pending events open on tap to
  edit or withdraw, and the approver sees the latest version ("updated by host"). Approved events before the start:
  edits go live right away; date, time or place changes notify everyone going and their parents ("Time changed: now
  6:30 PM") and give the approver a heads-up with **Undo**. Cancel: pick a reason; everyone going gets "Canceled —
  sorry!" with the reason; the event shows "Canceled" for the rest of that day, then disappears. After the start, only
  the description can be edited.
- **Reported photos**: reports go first to the approver of the organization the host belongs to ("Reported photos" on
  To approve: Keep / Remove). The owner (**Community Cool team**, the Safety tab) is the backstop: anything not
  handled within **48 hours**, and reports about an organization's own staff (photos the organization posted itself).
  Kids and parents only ever see "Reviewed by the Community Cool team". Hosts see no photo-preference counts (the
  photo settings are gone). Submit-form promise: "I'll follow the photo rules (faces are blurred automatically, no names)".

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
  `checkinagain`, `safearea` check the Dec 12 subtle fixes; `brand` checks the branding pass; `kidparent` checks the
  kid & parent batch; `hostsponsor` checks the host, approver & sponsor batch; `polish` checks the polish & My Shop batch; `herenow` checks the here-now counts; `spanish` checks every view in Español).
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

## Pre-launch list (simulated in the demo; needs a real server first; full list in the roadmap)
- Real push notifications (needs a server, and the Home Screen install on iPhone)
- Real texts/links for parent approval requests
- Real prize-code scanning at sponsor shops (ties into server-checked prize codes)
- Real face blurring (detect and blur or emoji-cover every face before a photo posts)
- Real maps positions for new places hosts add (the demo puts them at the city center until approved)

## 9. Future plans (don't build yet)
- Elementary schools will be a 3rd separate league. Elementary accounts will likely be run by parents on behalf of their
  kids. When a kid moves up to middle or high school, a parent can grant them their own access. The age at which parent
  permission is no longer needed is still undecided and goes to the privacy/legal review.
  (The league code is ready for it: add an `elementary` entry to `leagues` and give those schools `league: 'elementary'`.)
