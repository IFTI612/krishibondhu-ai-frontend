import { useTranslation } from 'react-i18next'
import { CheckCircle2, RotateCcw, Save, ShieldCheck } from 'lucide-react'
import Button from '../Button'
import Card from '../Card'
import Badge, { AIBadge } from '../Badge'
import ConfidenceBar from './ConfidenceBar'
import { fmtNum, pick } from '../../lib/format'

const SEVERITY = { none: 'green', low: 'blue', moderate: 'amber', high: 'red' }

function Section({ title, children }) {
  return (
    <section className="space-y-2">
      <h3 className="font-bold text-slate-900">{title}</h3>
      {children}
    </section>
  )
}

export default function DiseaseResult({ result, onSave, saving, saved, onReset }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language === 'bn' ? 'bn' : 'en'
  const d = result.disease
  const healthy = d.key === 'healthy'
  const other = lang === 'bn' ? d.name : d.nameBn

  return (
    <Card className="space-y-6">
      <div className="flex items-start gap-4">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-4xl" aria-hidden>{d.emoji}</span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <AIBadge />
            <Badge variant={SEVERITY[d.severity]}>{t('scan.severity')}: {t(`severity.${d.severity}`)}</Badge>
          </div>
          <h2 className="mt-2 text-2xl font-extrabold text-slate-900">{pick(d, lang)}</h2>
          <p className="text-sm text-slate-500" lang={lang === 'bn' ? 'en' : 'bn'}>{other}</p>
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700">{t('scan.confidence')}</span>
          <span className="font-bold text-slate-900">{fmtNum(result.confidence, lang)}%</span>
        </div>
        <ConfidenceBar value={result.confidence} />
      </div>

      <Section title={t('scan.topPredictions')}>
        <ul className="space-y-2">
          {result.predictions.map((p) => (
            <li key={p.key} className="flex items-center gap-3">
              <span className="w-6 text-center text-lg" aria-hidden>{p.emoji}</span>
              <span className="w-36 shrink-0 truncate text-sm text-slate-700 sm:w-48">{pick(p, lang)}</span>
              <ConfidenceBar value={p.confidence} thin className="flex-1" />
              <span className="w-10 text-end text-sm font-semibold text-slate-700">{fmtNum(p.confidence, lang)}%</span>
            </li>
          ))}
        </ul>
      </Section>

      {!healthy && (
        <Section title={t('scan.symptoms')}>
          <ul className="list-disc space-y-1 ps-5 text-sm text-slate-700">{d.symptoms[lang].map((s) => <li key={s}>{s}</li>)}</ul>
        </Section>
      )}

      <Section title={healthy ? t('scan.nextSteps') : t('scan.treatment')}>
        <ol className="space-y-2">
          {d.treatment[lang].map((s, i) => (
            <li key={s} className="flex gap-3 text-sm text-slate-700">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-800">{fmtNum(i + 1, lang)}</span>
              <span className="pt-0.5">{s}</span>
            </li>
          ))}
        </ol>
      </Section>

      <Section title={t('scan.prevention')}>
        <ul className="space-y-2">
          {d.prevention[lang].map((s) => (
            <li key={s} className="flex gap-2 text-sm text-slate-700">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />{s}
            </li>
          ))}
        </ul>
      </Section>

      <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row">
        <Button onClick={onSave} loading={saving} disabled={saved} icon={saved ? CheckCircle2 : Save} variant={saved ? 'secondary' : 'primary'} className="flex-1">
          {saved ? t('scan.saved') : t('scan.save')}
        </Button>
        <Button variant="outline" icon={RotateCcw} onClick={onReset} className="flex-1">{t('scan.scanAnother')}</Button>
      </div>
    </Card>
  )
}
