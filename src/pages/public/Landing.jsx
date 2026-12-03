import { useTranslation } from 'react-i18next'
import { Gauge, Handshake, LineChart, MessageCircle, ScanLine, ShieldCheck } from 'lucide-react'
import Button from '../../components/Button'
import Card from '../../components/Card'
import RoleCard from '../../components/RoleCard'
import { AIBadge } from '../../components/Badge'

const FEATURES = [
  { key: 'disease', icon: ScanLine, ai: true },
  { key: 'prices', icon: LineChart, ai: true },
  { key: 'direct', icon: Handshake },
  { key: 'secure', icon: ShieldCheck },
  { key: 'chat', icon: MessageCircle },
  { key: 'credit', icon: Gauge },
]
const STEPS = ['s1', 's2', 's3']
// Sourced facts about the problem (sources listed under them), not traction claims: this is a prototype.
const STATS = ['workforce', 'households', 'credit', 'markup']

function HeroMock() {
  const { t } = useTranslation()
  return (
    <div className="relative mx-auto mb-8 w-full max-w-sm lg:mb-0">
      {/* narrower on phones, where the card fills the width and a wider glow would make the page scroll sideways */}
      <div className="absolute -inset-x-2 -inset-y-6 -z-10 rounded-[2rem] bg-gradient-to-br from-brand-200/70 to-accent-100/80 blur-2xl sm:-inset-6" aria-hidden />
      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-700">{t('landing.mock.scanTitle')}</span>
          <AIBadge />
        </div>
        <div className="flex h-36 items-center justify-center rounded-xl bg-gradient-to-br from-brand-100 to-brand-50 text-6xl" aria-hidden>🍅</div>
        <div>
          <p className="font-bold text-slate-900">{t('landing.mock.disease')}</p>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
            <span>{t('landing.mock.confidence')}</span>
            <span className="font-semibold text-brand-700">92%</span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full w-[92%] rounded-full bg-brand-600" />
          </div>
        </div>
      </Card>
      <Card padding="p-4" className="absolute -bottom-6 -end-2 flex items-center gap-3 sm:-end-8">
        <span className="text-3xl" aria-hidden>🥔</span>
        <div>
          <p className="text-xs text-slate-500">{t('landing.mock.priceTitle')}</p>
          <p className="font-bold text-slate-900">৳32<span className="text-xs font-medium text-slate-500">{t('landing.mock.perKg')}</span></p>
          <p className="text-xs font-semibold text-brand-700">{t('landing.mock.priceNote')}</p>
        </div>
      </Card>
    </div>
  )
}

export default function Landing() {
  const { t } = useTranslation()
  return (
    <>
      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-1 text-sm font-medium text-brand-800">
            <AIBadge /> {t('landing.heroBadge')}
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight text-brand-900 sm:text-5xl lg:text-6xl">
            <span className="block">{t('landing.t1')}</span>
            <span className="block">{t('landing.t2')}</span>
            <span className="block text-accent-600">{t('landing.t3')}</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-slate-600">{t('landing.heroSub')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/login" size="lg">{t('common.getStarted')}</Button>
            <Button href="#how" variant="outline" size="lg">{t('common.learnMore')}</Button>
          </div>
        </div>
        <HeroMock />
      </section>

      {/* Roles */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">{t('landing.rolesTitle')}</h2>
        <p className="mt-2 text-slate-600">{t('landing.rolesSub')}</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {['farmer', 'business', 'bank', 'admin'].map((r) => <RoleCard key={r} role={r} to="/login" />)}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">{t('landing.featuresTitle')}</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ key, icon: Icon, ai }) => (
            <Card key={key} hover className="flex flex-col gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><Icon className="h-6 w-6" aria-hidden /></span>
              <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">{t(`landing.features.${key}.title`)}{ai && <AIBadge />}</h3>
              <p className="text-sm text-slate-600">{t(`landing.features.${key}.desc`)}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* How it works: a real sequence, so numbering is meaningful */}
      <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6">
        <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">{t('landing.howTitle')}</h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s} className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-500 font-bold text-white">{i + 1}</span>
              <div>
                <h3 className="font-bold text-slate-900">{t(`landing.how.${s}.title`)}</h3>
                <p className="mt-1 text-sm text-slate-600">{t(`landing.how.${s}.desc`)}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Why it matters: the problem in numbers, with sources */}
      <section className="bg-brand-800 text-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <h2 className="text-2xl font-bold sm:text-3xl">{t('landing.stats.title')}</h2>
          <p className="mt-2 max-w-3xl text-brand-100">{t('landing.stats.sdg')}</p>
          <dl className="mt-8 grid grid-cols-2 gap-6 md:grid-cols-4">
            {STATS.map((s) => (
              <div key={s} className="flex flex-col-reverse justify-end">
                <dt className="mt-1 text-sm text-brand-100">{t(`landing.stats.${s}.label`)}</dt>
                <dd className="text-3xl font-extrabold">{t(`landing.stats.${s}.value`)}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 text-xs text-brand-200">{t('landing.stats.sources')}</p>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-accent-100 p-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold text-brand-900">{t('landing.ctaTitle')}</h2>
            <p className="mt-1 text-slate-700">{t('landing.ctaSub')}</p>
          </div>
          <Button to="/login" size="lg">{t('common.getStarted')}</Button>
        </div>
      </section>
    </>
  )
}
