// Phase 2: GET /api/prices?crop=, GET /api/prices/forecast?crop=  (forecast comes from the ML service)
import { delay } from './client'
import { PRICES, DISTRICT_FACTOR } from '../mocks/prices'

export const PRICE_CROPS = Object.keys(PRICES)
const get = (crop) => {
  const p = PRICES[crop]
  if (!p) throw new Error(`No price data for ${crop}`)
  return p
}

export async function getPrices(crop = 'potato') {
  await delay(500)
  const { history, forecast, weekAgo, today } = get(crop)
  const peak = forecast.reduce((m, f) => (f.price > m.price ? f : m), forecast[0])
  const changePct = Math.round(((today - weekAgo) / weekAgo) * 1000) / 10
  // Simple rule: hold if the forecast peak is at least 3% above today, otherwise sell now.
  const hold = peak.price >= today * 1.03
  return {
    crop, unit: 'BDT/kg', today, changePct, history,
    bestTime: { action: hold ? 'hold' : 'sellNow', peakDate: peak.date, peakPrice: peak.price },
    byDistrict: Object.entries(DISTRICT_FACTOR).map(([district, f]) => ({ district, price: Math.round(today * (1 + f) * 10) / 10 })),
  }
}

export async function getForecast(crop = 'potato') {
  await delay(500)
  return { crop, aiForecast: true, confidence: 84, points: get(crop).forecast }
}
