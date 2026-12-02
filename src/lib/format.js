// Locale-aware formatting. Bangla uses Bengali digits; English uses lakh/crore grouping like Bangladesh.
const loc = (lang) => (lang === 'bn' ? 'bn-BD' : 'en-IN')
const toDate = (v) => new Date(v.length === 10 ? `${v}T12:00:00` : v)

export const fmtNum = (n, lang, opts) => new Intl.NumberFormat(loc(lang), opts).format(n)
export const fmtBDT = (n, lang) => `৳${fmtNum(Math.round(n), lang)}`
export const fmtDay = (v, lang) => new Intl.DateTimeFormat(loc(lang), { weekday: 'long' }).format(toDate(v))
export const fmtDateTime = (v, lang) => (lang === 'bn'
  ? `${fmtDate(v, lang)}, ${fmtTime(v, lang)}`
  : new Intl.DateTimeFormat(loc(lang), { dateStyle: 'medium', timeStyle: 'short' }).format(toDate(v)))
export const fmtDate = (v, lang) => new Intl.DateTimeFormat(loc(lang), { dateStyle: 'medium' }).format(toDate(v))
export const pick = (obj, lang, key = 'name') => (lang === 'bn' ? obj[`${key}Bn`] ?? obj[key] : obj[key])
export const fmtShortDate = (v, lang) => new Intl.DateTimeFormat(loc(lang), { day: 'numeric', month: 'short' }).format(toDate(v))
export const fmtCompact = (n, lang) => new Intl.NumberFormat(loc(lang), { notation: 'compact', maximumFractionDigits: 1 }).format(n)
// Bangla names the time of day ("৫:৩০ বিকাল") instead of the English "PM" that bn-BD would print.
const TIME = { bn: { hour: 'numeric', minute: '2-digit', dayPeriod: 'short' }, en: { timeStyle: 'short' } }
export const fmtTime = (v, lang) => new Intl.DateTimeFormat(loc(lang), TIME[lang] ?? TIME.en).format(toDate(v))
// Voice-note length as m:ss ("0:07" / "০:০৭").
export const fmtDuration = (sec, lang) => {
  const s = Math.max(0, Math.round(sec))
  return `${fmtNum(Math.floor(s / 60), lang)}:${fmtNum(s % 60, lang, { minimumIntegerDigits: 2 })}`
}
