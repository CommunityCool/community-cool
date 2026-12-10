# Click-through checks (one per build step)

These drive the app in a phone-sized browser (Playwright) and save screenshots
to `screenshots/`. Start the app first with `npx vite --port 5173`, then run
for example `node tests/e2e/step5.cjs`. They are not run on GitHub; the points
tests in `tests/points.test.ts` are.
