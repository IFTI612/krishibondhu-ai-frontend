import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Banknote, Gauge, Handshake, Lightbulb } from 'lucide-react'
import Button from '../../components/Button'
import Card from '../../components/Card'
import EmptyState from '../../components/EmptyState'
import QueryBoundary from '../../components/QueryBoundary'
import { Skeleton } from '../../components/Spinner'
import { useToast } from '../../components/Toast'
import CategoryBreakdown from '../../components/credit/CategoryBreakdown'
import LoanApplyModal from '../../components/credit/LoanApplyModal'
import LoanCard from '../../components/credit/LoanCard'
import ScoreGauge, { BandBadge, BandScale } from '../../components/credit/ScoreGauge'
import { useAuthStore } from '../../store/useAuthStore'
import { BANDS, getCreditScore, getMyLoans, setScoreSharing } from '../../api/credit'
import { fmtBDT, fmtNum } from '../../lib/format'
import { cn } from '../../lib/cn'

function SharingCard({ score }) {
  const { t } = useTranslation()
  const toast = useToast()
  const queryClient = useQueryClient()
  const toggle = useMutation({
    mutationFn: () => setScoreSharing(!score.shareScore),
    onSuccess: (r) => {
      ;['creditScore', 'scoredFarmers', 'bankStats'].forEach((k) => queryClient.invalidateQueries({ queryKey: [k] }))
      toast.success(t(r.shareScore ? 'credit.sharingOnToast' : 'credit.sharingOffToast'))
    },
  })
  return (
    <Card className="space-y-3">
      <h2 className="flex items-center gap-2 font-bold text-slate-900"><Handshake className="h-5 w-5 text-brand-700" aria-hidden />{t('credit.sharingTitle')}</h2>
      <p className="text-sm text-slate-600">{t('credit.sharingDesc')}</p>
      <button type="button" role="switch" aria-checked={score.shareScore} aria-label={t('credit.sharingTitle')} disabled={toggle.isPending} onClick={() => toggle.mutate()} className={cn('relative h-8 w-14 shrink-0 rounded-full transition', score.shareScore ? 'bg-brand-700' : 'bg-slate-300')}>
        <span className={cn('absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all', score.shareScore ? 'start-7' : 'start-1')} />
      </button>
    </Card>
  )
}

function Eligibility({ score, pending, onApply }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const eligible = score.limit > 0
  return (
    <Card className="space-y-3">
      <h2 className="flex items-center gap-2 font-bold text-slate-900"><Banknote className="h-5 w-5 text-brand-700" aria-hidden />{t('credit.loanTitle')}</h2>
      <p className="text-sm text-slate-500">{t('credit.limit')}</p>
      <p className="text-3xl font-extrabold text-brand-800">{eligible ? fmtBDT(score.limit, lang) : t('credit.limitNone')}</p>
      {!eligible && <p className="text-sm text-slate-600">{t('credit.limitNoneDesc', { points: fmtNum(BANDS[1].min, lang) })}</p>}
      {eligible && <Button size="lg" onClick={onApply} disabled={pending} className="w-full">{t('credit.apply')}</Button>}
      {pending && <p className="text-sm font-medium text-accent-800">{t('credit.pendingNote')}</p>}
      <p className="text-xs text-slate-400">{t('credit.limitNote')}</p>
    </Card>
  )
}

export default function Credit() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const user = useAuthStore((s) => s.user)
  const [applyOpen, setApplyOpen] = useState(false)
  const score = useQuery({ queryKey: ['creditScore', user.id], queryFn: () => getCreditScore() })
  const loans = useQuery({ queryKey: ['myLoans', user.id], queryFn: getMyLoans })

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">{t('credit.title')}</h1>
        <p className="mt-1 max-w-2xl text-slate-600">{t('credit.sub')}</p>
      </header>

      <QueryBoundary query={score} loading={<div className="grid gap-6 lg:grid-cols-3"><Skeleton className="h-96 lg:col-span-2" /><Skeleton className="h-96" /></div>}>
        {(s) => (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <Card className="space-y-5">
                <div className="flex flex-wrap items-center gap-6">
                  <ScoreGauge total={s.total} band={s.band} />
                  <div className="space-y-2">
                    <BandBadge band={s.band} className="text-sm" />
                    <p className="text-lg font-bold text-slate-900">{fmtNum(s.total, lang)} {t('credit.points')}</p>
                    <p className="max-w-xs text-sm text-slate-600">{s.next ? t('credit.nextBand', { n: fmtNum(s.next.pointsNeeded, lang), band: t(`credit.bands.${s.next.band}`) }) : t('credit.topBand')}</p>
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-sm font-medium text-slate-600">{t('credit.bandsTitle')}</p>
                  <BandScale total={s.total} band={s.band} />
                </div>
              </Card>
              <Card className="space-y-4">
                <h2 className="text-lg font-bold text-slate-900">{t('credit.breakdown')}</h2>
                <CategoryBreakdown score={s} />
              </Card>
            </div>

            <div className="space-y-6">
              <Eligibility score={s} pending={loans.data?.some((l) => l.status === 'submitted')} onApply={() => setApplyOpen(true)} />
              <SharingCard score={s} />
              {s.tips.length > 0 && (
                <Card className="space-y-3">
                  <h2 className="flex items-center gap-2 font-bold text-slate-900"><Lightbulb className="h-5 w-5 text-accent-600" aria-hidden />{t('credit.tipsTitle')}</h2>
                  <ul className="space-y-3">
                    {s.tips.map((tip) => (
                      <li key={tip.key} className="rounded-xl bg-accent-50 p-3 text-sm text-slate-700">
                        {t(`credit.tips.${tip.key}`)}
                        <span className="mt-1 block text-xs font-semibold text-accent-800">{t('credit.tipGain', { n: fmtNum(tip.gap, lang) })}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>
            <LoanApplyModal open={applyOpen} limit={s.limit} onClose={() => setApplyOpen(false)} />
          </div>
        )}
      </QueryBoundary>

      <section aria-labelledby="my-loans" className="space-y-3">
        <h2 id="my-loans" className="text-lg font-bold text-slate-900">{t('credit.myLoans')}</h2>
        <QueryBoundary
          query={loans}
          loading={<Skeleton className="h-24" />}
          isEmpty={(l) => l.length === 0}
          empty={<EmptyState icon={Gauge} title={t('credit.noLoans')} description={t('credit.noLoansDesc')} />}
        >
          {(list) => <div className="grid gap-4 md:grid-cols-2">{list.map((l) => <LoanCard key={l.id} loan={l} />)}</div>}
        </QueryBoundary>
      </section>
      <p className="text-xs text-slate-400">{t('credit.disclaimer')}</p>
    </div>
  )
}
