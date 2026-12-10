# Click-through checks (one per build step)

These drive the app in a phone-sized browser (Playwright) and save screenshots
to `screenshots/`. Start the app first with `npx vite --port 5173`, then run
for example `node tests/e2e/step5.cjs`. They are not run on GitHub; the points
tests in `tests/points.test.ts` are.

Steps 0–2 checked early stand-ins that later steps replaced on purpose (a "+50 test
points" button, placeholder screens, a "coming soon" pop-up), so they no longer pass.
They're kept as a record. Steps 3 onward should all pass on the current app.

`step11.cjs` follows DEMO-SCRIPT.md. Run it against the live site with
`node tests/e2e/step11.cjs https://communitycool.github.io/community-cool/`.
