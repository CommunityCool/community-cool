// Directions open the phone's own map app (owner, Dec 2026):
// iPhone/iPad → Apple Maps app (maps://), Android → geo: (the phone's default map app),
// computer → Apple Maps on the web. "Other apps": Google Maps and Waze.
type P = { name: string; lat: number; lng: number }

export function platform(ua = typeof navigator === 'undefined' ? '' : navigator.userAgent, touch = typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1) {
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch)) return 'ios' // iPadOS reports a Mac
  if (/Android/.test(ua)) return 'android'
  return 'computer'
}

export function directionsFor(p: P, address: string, os = platform()) {
  const q = encodeURIComponent(`${p.name}, ${address}`)
  const ll = `${p.lat},${p.lng}`
  // Apple Maps: the address as text (coordinate destinations can snap to a nearby place).
  const main = os === 'ios' ? `maps://?daddr=${q}`
    : os === 'android' ? `geo:0,0?q=${ll}(${encodeURIComponent(p.name)})`
    : `https://maps.apple.com/?daddr=${q}`
  return {
    main, newTab: os === 'computer',
    google: `https://www.google.com/maps/dir/?api=1&destination=${q}`,
    waze: `https://waze.com/ul?ll=${ll}&navigate=yes`,
  }
}
