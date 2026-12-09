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
  return miles >= 0.1 ? `${miles.toFixed(1)} mi` : `${Math.round(m * 3.281)} ft`
}

// Ask the phone for its location (the phone shows its own permission prompt).
export function getPosition(): Promise<{ lat: number; lng: number; accuracy: number }> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) return reject(new Error('This browser can’t share location.'))
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy }),
      (err) =>
        reject(new Error(err.code === 1
          ? 'Location is turned off for this site. Allow it in your phone settings, or switch to Pretend mode.'
          : 'Couldn’t find your location. Try again, or switch to Pretend mode.')),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
    )
  })
}
