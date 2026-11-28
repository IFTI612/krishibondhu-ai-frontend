import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { History } from 'lucide-react'
import Card from '../Card'
import EmptyState from '../EmptyState'
import QueryBoundary from '../QueryBoundary'
import Badge from '../Badge'
import { Skeleton } from '../Spinner'
import { getScanHistory } from '../../api/disease'
import { fmtDateTime, fmtNum, pick } from '../../lib/format'

const SEVERITY = { none: 'green', low: 'blue', moderate: 'amber', high: 'red' }

export default function ScanHistory() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const query = useQuery({ queryKey: ['scans'], queryFn: getScanHistory })
  return (
    <section aria-labelledby="scan-history">
      <h2 id="scan-history" className="mb-3 flex items-center gap-2 text-lg font-bold text-slate-900"><History className="h-5 w-5 text-brand-700" aria-hidden />{t('scan.history')}</h2>
      <QueryBoundary
        query={query}
        loading={<Skeleton className="h-32" />}
        isEmpty={(list) => list.length === 0}
        empty={<EmptyState icon={History} title={t('scan.historyEmpty')} description={t('scan.historyEmptyDesc')} />}
      >
        {(list) => (
          <Card padding="p-0">
            <ul className="divide-y divide-slate-100">
              {list.map((s) => (
                <li key={s.id} className="flex min-h-16 items-center gap-3 px-4 py-3">
                  {s.thumb ? (
                    <img src={s.thumb} alt="" className="h-11 w-11 shrink-0 rounded-xl object-cover" />
                  ) : (
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-2xl" aria-hidden>{s.emoji}</span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-slate-900">{pick(s, lang)}</p>
                    <p className="text-xs text-slate-500">{fmtDateTime(s.scannedAt, lang)}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="text-sm font-bold text-slate-800">{fmtNum(s.confidence, lang)}%</span>
                    <Badge variant={SEVERITY[s.severity]}>{t(`severity.${s.severity}`)}</Badge>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </QueryBoundary>
    </section>
  )
}
