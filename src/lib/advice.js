import { fmtDay } from './format'

// Turns a rule-based advice item from api/weather.js into a localized sentence.
export const adviceText = (t, lang, a) => t(`weather.advice.${a.key}`, { day: a.date ? fmtDay(a.date, lang) : '' })
