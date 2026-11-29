// Simple route maths for the tracking map (straight-line distance with a gentle curve for the road).
export function haversineKm(a, b) {
  const rad = (d) => (d * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

// Point at fraction t (0..1) along a curved route from a to b.
export function arcPoint(a, b, t, bend = 0.12) {
  const off = Math.sin(Math.PI * t) * bend
  return [a.lat + (b.lat - a.lat) * t - (b.lat - a.lat) * off, a.lng + (b.lng - a.lng) * t + (b.lng - a.lng) * off]
}

export const routePoints = (a, b, n = 60) => Array.from({ length: n + 1 }, (_, i) => arcPoint(a, b, i / n))

const AVG_SPEED_KMH = 40
// Road distance is roughly 1.25x the straight line.
export const roadKm = (a, b) => Math.round(haversineKm(a, b) * 1.25)
export const etaMinutes = (a, b, progress) => Math.round(((roadKm(a, b) / AVG_SPEED_KMH) * 60) * (1 - progress))
