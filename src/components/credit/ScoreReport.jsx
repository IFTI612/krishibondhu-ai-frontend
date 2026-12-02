import { useTranslation } from 'react-i18next'
import Card from '../Card'
import CategoryBreakdown from './CategoryBreakdown'
import ScoreGauge, { BandBadge, BandScale } from './ScoreGauge'
import { fmtBDT, fmtNum } from '../../lib/format'

function Fact({ label, children }) {
  return <div className="flex justify-between gap-3 text-sm"><dt className="text-slate-500">{label}</dt><dd className="font-semibold text-slate-900">{children}</dd></div>
}

// Full report used by the bank: score, band scale, breakdown and the underlying order facts.
export default function ScoreReport({ score }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const f = score.facts
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-5">
        <ScoreGauge total={score.total} band={score.band} size={140} />
        <div className="space-y-2">
          <BandBadge band={score.band} />
          <p className="text-sm text-slate-500">{t('credit.limit')}</p>
          <p className="text-2xl font-extrabold text-slate-900">{score.limit > 0 ? fmtBDT(score.limit, lang) : t('credit.limitNone')}</p>
        </div>
      </div>
      <BandScale total={score.total} band={score.band} />
      <section>
        <h3 className="mb-3 font-bold text-slate-900">{t('credit.breakdown')}</h3>
        <CategoryBreakdown score={score} />
      </section>
      <section>
        <h3 className="mb-3 font-bold text-slate-900">{t('bank.factsTitle')}</h3>
        <Card padding="p-4" className="bg-slate-50">
          <dl className="space-y-2">
            <Fact label={t('bank.facts.sales')}>{fmtBDT(f.gmv, lang)}</Fact>
            <Fact label={t('bank.facts.completed')}>{fmtNum(f.completed, lang)}</Fact>
            <Fact label={t('bank.facts.buyers')}>{fmtNum(f.buyers, lang)}</Fact>
            <Fact label={t('bank.facts.disputes')}>{fmtNum(f.disputedOpen, lang)} / {fmtNum(f.refunded, lang)}</Fact>
            <Fact label={t('bank.facts.listings')}>{fmtNum(f.listings, lang)}</Fact>
            <Fact label={t('bank.facts.scans')}>{fmtNum(f.scans, lang)}</Fact>
            <Fact label={t('bank.facts.verified')}>{f.verified ? t('bank.yes') : t('bank.no')}</Fact>
          </dl>
        </Card>
      </section>
      <p className="text-xs text-slate-400">{t('bank.consentNote')}</p>
    </div>
  )
}
