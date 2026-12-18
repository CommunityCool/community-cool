import { t } from './i18n.ts'

// Distance between two map points, in meters.
export function distanceMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371000
  const rad = (d: number) => (d * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(x))
}

export function friendlyDistance(m: number) {
  const miles = m / 1609.34
  return miles >= 0.1 ? t('{n} mi', { n: miles.toFixed(1) }) : t('{n} ft', { n: Math.round(m * 3.281) })
}

// Why location didn't work: "denied" (turned off for this site) or "unavailable" (no fix in time).
export class LocationError extends Error {
  kind: 'denied' | 'unavailable'
  constructor(kind: 'denied' | 'unavailable', msg: string) {
    super(msg)
    this.kind = kind
  }
}

// Ask the phone for its location (the phone shows its own permission prompt).
// The app shows its own friendly screen first (CheckInSheet), and only asks when you tap Check in.
export function getPosition(): Promise<{ lat: number; lng: number; accuracy: number }> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) return reject(new LocationError('unavailable', t('This browser can’t share location.')))
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy }),
      (err) =>
        reject(err.code === 1
          ? new LocationError('denied', t('Location is turned off for Community Cool.'))
          : new LocationError('unavailable', t('Couldn’t find your location.'))),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
    )
  })
}
