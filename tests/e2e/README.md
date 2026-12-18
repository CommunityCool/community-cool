# Click-through checks (one per build step)

These drive the app in a phone-sized browser (Playwright) and save screenshots
to `screenshots/`. Start the app first with `npx vite --port 5173`, then run
for example `node tests/e2e/step5.cjs`. They are not run on GitHub; the points
tests in `tests/points.test.ts` are.

`step0.cjs` checked an early stand-in (a "+50 test points" button) that was removed on
purpose, so it no longer passes; it's kept as a record. Every other check (`step1`–`step11`,
`fixes`, `phase1`, `covers`, `header`, `phase15`, `phase2`, `livecorner`, `popup`, `swipe`, `checkinagain`, `safearea`, `brand`, `kidparent`, `hostsponsor`, `polish`) should pass on the current app. A check
passes only if it prints `errors: []` and no `FAIL` or `TimeoutError`.

`step11.cjs` follows DEMO-SCRIPT.md. Run it against the live site with
`node tests/e2e/step11.cjs https://communitycool.github.io/community-cool/`.
