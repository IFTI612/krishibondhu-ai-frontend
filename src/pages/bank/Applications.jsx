import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { Banknote, Check, Gauge, Handshake, Landmark, X } from 'lucide-react'
import Button from '../../components/Button'
import Card from '../../components/Card'
import Drawer from '../../components/Drawer'
import EmptyState from '../../components/EmptyState'
import QueryBoundary from '../../components/QueryBoundary'
import StatCard from '../../components/StatCard'
import Tabs from '../../components/Tabs'
import { Skeleton } from '../../components/Spinner'
import DecisionModal from '../../components/credit/DecisionModal'
import { LoanStatusBadge } from '../../components/credit/LoanCard'
import { BandBadge } from '../../components/credit/ScoreGauge'
import ScoreReport from '../../components/credit/ScoreReport'
import { getBankStats, getLoanApplications } from '../../api/credit'
import { fmtBDT, fmtDate, fmtNum, pick } from '../../lib/format'

function Detail({ loan, onDecide }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  return (
    <>
      <div className="flex items-center gap-3">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-3xl" aria-hidden>{loan.farmer.avatar}</span>
        <div className="min-w-0">
          <p className="truncate text-lg font-bold text-slate-900">{pick(loan.farmer, lang)}</p>
          <p className="text-sm text-slate-500">{t(`districts.${loan.farmer.district}`)}</p>
        </div>
        <LoanStatusBadge status={loan.status} />
      </div>
      <Card padding="p-4" className="space-y-1 bg-slate-50">
        <p className="text-sm text-slate-500">{t('bank.request')}</p>
        <p className="text-2xl font-extrabold text-slate-900">{fmtBDT(loan.amount, lang)}</p>
        <p className="text-sm text-slate-600">{t(`credit.purposes.${loan.purpose}`)} · {t('credit.monthsOption', { n: fmtNum(loan.months, lang) })}</p>
        <p className="text-xs text-slate-400">{t('bank.scoreAtApply')}: {fmtNum(loan.snapshot.total, lang)}</p>
      </Card>
      {loan.status === 'submitted' ? (
        <div className="space-y-3">
          <h3 className="font-bold text-slate-900">{t('bank.decision')}</h3>
          <Button size="lg" icon={Check} onClick={() => onDecide('approve')} className="w-full">{t('bank.approve')}</Button>
          <Button size="lg" variant="outline" icon={X} onClick={() => onDecide('decline')} className="w-full">{t('bank.decline')}</Button>
        </div>
      ) : (
        <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-900">
          {loan.status === 'approved' ? t('credit.approvedAmount', { amount: fmtBDT(loan.approvedAmount, lang) }) : t(`credit.declineReasons.${loan.declineReason}`)} · {t('bank.decidedOn', { date: fmtDate(loan.decidedAt, lang) })}
        </p>
      )}
      <ScoreReport score={loan.score} />
    </>
  )
}

export default function Applications() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const [tab, setTab] = useState('pending')
  const [openId, setOpenId] = useState(null)
  const [mode, setMode] = useState(null)
  const loans = useQuery({ queryKey: ['loans'], queryFn: getLoanApplications })
  const stats = useQuery({ queryKey: ['bankStats'], queryFn: getBankStats })
  const selected = loans.data?.find((l) => l.id === openId)

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">{t('bank.title')}</h1>
        <p className="mt-1 text-slate-600">{t('bank.sub')}</p>
      </header>

      <QueryBoundary query={stats} loading={<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}</div>}>
        {(s) => (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={Landmark} tone="amber" label={t('bank.pending')} value={fmtNum(s.pending, lang)} />
            <StatCard icon={Banknote} label={t('bank.approvedTotal')} value={fmtBDT(s.approvedAmount, lang)} />
            <StatCard icon={Handshake} tone="blue" label={t('bank.sharing')} value={fmtNum(s.sharingFarmers, lang)} />
            <StatCard icon={Gauge} tone="violet" label={t('bank.avgScore')} value={fmtNum(s.averageScore, lang)} />
          </div>
        )}
      </QueryBoundary>

      <QueryBoundary query={loans} loading={<div className="space-y-4"><Skeleton className="h-12" /><Skeleton className="h-28" /><Skeleton className="h-28" /></div>}>
        {(all) => {
          const inTab = (id) => all.filter((l) => id === 'all' || (id === 'pending') === (l.status === 'submitted'))
          const tabs = [['pending', 'tabPending'], ['decided', 'tabDecided'], ['all', 'tabAll']].map(([id, key]) => ({ id, label: t(`bank.${key}`), count: inTab(id).length, highlight: id === 'pending' }))
          const shown = inTab(tab)
          return (
            <>
              <Tabs tabs={tabs} value={tab} onChange={setTab} label={t('bank.title')} />
              <div id="tab-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
                {shown.length === 0 ? (
                  <EmptyState icon={Landmark} title={t('bank.empty')} description={t('bank.emptyDesc')} />
                ) : (
                  <ul className="space-y-4">
                    {shown.map((l) => (
                      <li key={l.id}>
                        <Card hover className="flex flex-wrap items-center gap-4">
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-50 text-2xl" aria-hidden>{l.farmer.avatar}</span>
                          <div className="min-w-0 flex-1 basis-48">
                            <p className="truncate font-bold text-slate-900">{pick(l.farmer, lang)}</p>
                            <p className="text-sm text-slate-500">{t(`credit.purposes.${l.purpose}`)} · {t('credit.monthsOption', { n: fmtNum(l.months, lang) })}</p>
                          </div>
                          <div className="flex items-center gap-2"><span className="font-extrabold text-slate-900">{fmtNum(l.score.total, lang)}</span><BandBadge band={l.score.band} /></div>
                          <p className="text-lg font-extrabold text-slate-900">{fmtBDT(l.amount, lang)}</p>
                          <LoanStatusBadge status={l.status} />
                          <Button variant={l.status === 'submitted' ? 'primary' : 'outline'} onClick={() => setOpenId(l.id)}>{t('bank.review')}</Button>
                        </Card>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )
        }}
      </QueryBoundary>

      <Drawer open={Boolean(selected)} onClose={() => setOpenId(null)} title={selected ? t('bank.drawerTitle', { id: selected.id.toUpperCase() }) : ''}>
        {selected && <Detail loan={selected} onDecide={setMode} />}
      </Drawer>
      <DecisionModal loan={selected} mode={mode} onClose={() => setMode(null)} onDone={() => setMode(null)} />
    </div>
  )
}
