// Phone settings for the click-through checks. Sample "live" events only run 8 AM–9 PM,
// so the browser is given a time zone where it's mid-afternoon right now (or the hour you pass).
const { devices } = require('playwright');
function zoneForLocalHour(hour = 15) {
  const off = ((hour - new Date().getUTCHours() + 36) % 24) - 12; // -12..11
  return off >= 0 ? `Etc/GMT-${off}` : `Etc/GMT+${-off}`; // Etc/GMT signs are reversed
}
const phone = (hour) => ({ ...devices['iPhone 13'], timezoneId: zoneForLocalHour(hour) });
module.exports = { phone, zoneForLocalHour };
