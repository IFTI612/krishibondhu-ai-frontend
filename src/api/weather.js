// Phase 2: GET /api/weather?district=  (advice stays rule-based on the server)
import { delay } from './client'
import { DISTRICTS, forecasts } from '../mocks/weather'

// Rule-based advice. `key` maps to i18n `weather.advice.<key>`; `date` lets the UI print a localized weekday.
function buildAdvice(days) {
  const advice = []
  const rainy = days.find((d) => d.rainChance >= 70)
  if (rainy) advice.push({ id: 'heavyRain', severity: 'warning', key: 'heavyRain', date: rainy.date })
  if (days.some((d) => d.rainChance >= 60 && d.humidity >= 80)) {
    advice.push({ id: 'fungalRisk', severity: 'warning', key: 'fungalRisk', crops: ['tomato', 'potato', 'brinjal'] })
  }
  if (days.some((d) => d.tempMax >= 35)) advice.push({ id: 'heat', severity: 'warning', key: 'heat' })
  const windy = days.find((d) => d.wind >= 25)
  if (windy) advice.push({ id: 'wind', severity: 'warning', key: 'wind', date: windy.date })
  if (days.every((d) => d.rainChance < 30)) advice.push({ id: 'dryWindow', severity: 'good', key: 'dryWindow' })
  return advice
}

export async function getDistricts() {
  await delay(100)
  return Object.keys(DISTRICTS)
}

export async function getWeather(district = 'Rajshahi') {
  await delay(500)
  const days = forecasts[district] ?? forecasts.Rajshahi
  return { district: forecasts[district] ? district : 'Rajshahi', days, advice: buildAdvice(days) }
}
