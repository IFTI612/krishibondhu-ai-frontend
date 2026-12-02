import { fmtBDT, fmtNum } from './format'

// One colour per KrishiScore band, from red (building) to deep green (excellent).
export const BAND_COLOR = { building: '#ef4444', fair: '#f59e0b', good: '#65a30d', veryGood: '#16a34a', excellent: '#15803d' }
export const BAND_VARIANT = { building: 'red', fair: 'amber', good: 'green', veryGood: 'green', excellent: 'green' }
export const PURPOSES = ['inputs', 'equipment', 'irrigation', 'storage']
export const TENURES = [3, 6, 9, 12]

// One plain-language sentence per scoring category, built from the farmer's real numbers.
export function describeCategory(t, lang, key, f) {
  const n = (v) => fmtNum(v, lang)
  switch (key) {
    case 'sales': return t('credit.cat.sales.desc', { gmv: fmtBDT(f.gmv, lang) })
    case 'reliability': return f.considered ? t('credit.cat.reliability.desc', { done: n(f.completed), total: n(f.considered) }) : t('credit.cat.reliability.none')
    case 'disputes': return f.completed ? t('credit.cat.disputes.desc', { open: n(f.disputedOpen), refunded: n(f.refunded) }) : t('credit.cat.disputes.none')
    case 'buyers': return t('credit.cat.buyers.desc', { n: n(f.buyers) })
    case 'profile': return t(f.verified ? 'credit.cat.profile.verified' : 'credit.cat.profile.unverified', { trust: n(f.trust) })
    case 'activity': return t('credit.cat.activity.desc', { listings: n(f.listings), scans: n(f.scans) })
    default: return t('credit.cat.consistency.desc', { n: n(f.recent) })
  }
}
