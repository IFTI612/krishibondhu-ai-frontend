import { daysAgo, dateOnly } from './time'

// weekAgo -> today is the last-7-day move shown in alerts (potato is +8%).
const SPEC = {
  potato: { base: 30, weekAgo: 29.6, today: 32, fcEnd: 35, seed: 1 },
  tomato: { base: 58, weekAgo: 56, today: 55, fcEnd: 52, seed: 2 },
  rice: { base: 50, weekAgo: 51.5, today: 52, fcEnd: 53, seed: 3 },
  onion: { base: 78, weekAgo: 73, today: 70, fcEnd: 66, seed: 4 },
  brinjal: { base: 55, weekAgo: 58, today: 60, fcEnd: 63, seed: 5 },
}
const r1 = (n) => Math.round(n * 10) / 10

function build({ base, weekAgo, today, fcEnd, seed }) {
  const history = []
  for (let i = 0; i < 30; i++) {
    let v
    if (i <= 22) {
      const noise = i === 0 || i === 22 ? 0 : base * 0.025 * Math.sin(i * 1.3 + seed)
      v = base + (weekAgo - base) * (i / 22) + noise
    } else {
      v = weekAgo + (today - weekAgo) * ((i - 22) / 7)
    }
    history.push({ date: dateOnly(daysAgo(29 - i)), price: r1(v) })
  }
  const forecast = []
  for (let d = 1; d <= 7; d++) {
    const v = today + (fcEnd - today) * (d / 7)
    const band = v * 0.012 * Math.pow(d, 0.8)
    forecast.push({ date: dateOnly(daysAgo(-d)), price: r1(v), low: r1(v - band), high: r1(v + band) })
  }
  return { history, forecast, weekAgo, today }
}

export const PRICES = Object.fromEntries(Object.entries(SPEC).map(([k, s]) => [k, build(s)]))

// Regional price difference vs. the national average.
export const DISTRICT_FACTOR = { Rajshahi: -0.06, Bogura: -0.04, Jessore: -0.02, Rangpur: -0.01, Dhaka: 0.08, Chattogram: 0.1 }

// Tonnes per district. Insights are derived from supply/demand ratios in the api layer.
export const SUPPLY_DEMAND = [
  { crop: 'tomato', district: 'Jessore', supply: 1300, demand: 1000 },
  { crop: 'potato', district: 'Rajshahi', supply: 3000, demand: 2100 },
  { crop: 'potato', district: 'Bogura', supply: 2600, demand: 2400 },
  { crop: 'onion', district: 'Rajshahi', supply: 900, demand: 1250 },
  { crop: 'brinjal', district: 'Bogura', supply: 640, demand: 800 },
  { crop: 'rice', district: 'Rajshahi', supply: 5200, demand: 4900 },
  { crop: 'rice', district: 'Jessore', supply: 3100, demand: 3300 },
  { crop: 'onion', district: 'Dhaka', supply: 700, demand: 760 },
]
