// Phone settings for the click-through checks. Sample "live" events only run 8 AM–9 PM,
// so the browser is given a time zone where it's mid-afternoon right now (or the hour you pass).
const { devices } = require('playwright');
function zoneForLocalHour(hour = 15) {
  const off = ((hour - new Date().getUTCHours() + 36) % 24) - 12; // -12..11
  return off >= 0 ? `Etc/GMT-${off}` : `Etc/GMT+${-off}`; // Etc/GMT signs are reversed
}
const phone = (hour) => ({ ...devices['iPhone 13'], timezoneId: zoneForLocalHour(hour) });
// Older checks predate the Phase 1.5 "We only check your location when you tap Check in" screen:
// tap "OK, check my location" whenever it shows up, so they keep testing what they did before.
const passPrimer = (page) => page.addLocatorHandler(page.locator('.ci-primer'), async () => {
  await page.click('.ci-primer .btn.primary');
});
module.exports = { phone, zoneForLocalHour, passPrimer };
