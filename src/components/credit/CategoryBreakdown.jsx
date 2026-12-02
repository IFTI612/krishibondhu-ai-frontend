import { useTranslation } from 'react-i18next'
import ConfidenceBar from '../disease/ConfidenceBar'
import { describeCategory } from '../../lib/credit'
import { fmtNum } from '../../lib/format'

// Points per scoring category with a plain-language reason for each.
export default function CategoryBreakdown({ score }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  return (
    <ul className="space-y-5">
      {score.categories.map((c) => (
        <li key={c.key}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3">
            <span className="font-semibold text-slate-900">{t(`credit.cat.${c.key}.title`)}</span>
            <span className="shrink-0 text-sm font-bold text-slate-900">{fmtNum(c.points, lang)}<span className="font-medium text-slate-400"> / {fmtNum(c.max, lang)}</span></span>
          </div>
          <ConfidenceBar value={Math.round((c.points / c.max) * 100)} thin />
          <p className="mt-1.5 text-sm text-slate-500">{describeCategory(t, lang, c.key, score.facts)}</p>
        </li>
      ))}
    </ul>
  )
}
