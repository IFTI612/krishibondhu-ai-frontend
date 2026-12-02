import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Gavel, HandCoins, Undo2 } from 'lucide-react'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import Card from '../../components/Card'
import Drawer from '../../components/Drawer'
import EmptyState from '../../components/EmptyState'
import Modal from '../../components/Modal'
import QueryBoundary from '../../components/QueryBoundary'
import { Skeleton } from '../../components/Spinner'
import Tabs from '../../components/Tabs'
import { useToast } from '../../components/Toast'
import ConversationEvidence from '../../components/chat/ConversationEvidence'
import { getDisputes, resolveDispute } from '../../api/admin'
import { fmtBDT, fmtDate, fmtDateTime, fmtNum, pick } from '../../lib/format'

function Claim({ title, who, tone, children }) {
  return (
    <section className={`space-y-2 rounded-xl border p-4 ${tone}`}>
      <h3 className="font-bold text-slate-900">{title}</h3>
      <p className="text-sm text-slate-500">{who}</p>
      <div className="text-sm text-slate-800">{children}</div>
    </section>
  )
}

function DisputeDetail({ d, onResolve }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const o = d.order
  return (
    <>
      <div className="flex items-center gap-3">
        <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-brand-50 text-3xl" aria-hidden>{o.emoji}</span>
        <div className="min-w-0">
          <p className="text-lg font-bold text-slate-900">{pick({ name: o.productName, nameBn: o.productNameBn }, lang)} · {fmtNum(o.quantityKg, lang)} {t('units.kg')}</p>
          <p className="text-sm text-slate-500">{t('disputes.order')} {o.id.toUpperCase()}</p>
        </div>
        <Badge variant={d.status === 'open' ? 'red' : 'green'} className="ms-auto">{t(`disputes.${d.status}`)}</Badge>
      </div>
      <p className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm">
        <span className="text-slate-500">{t('disputes.inEscrow')}</span>
        <span className="text-lg font-extrabold text-slate-900">{fmtBDT(o.total, lang)}</span>
      </p>
      <Claim title={t('disputes.buyerClaim')} who={`${pick(d.buyer, lang)} · ${fmtDateTime(d.createdAt, lang)}`} tone="border-red-200 bg-red-50/50">
        <p className="mb-1 font-semibold">{t(`dispute.reasons.${d.reason}`, d.reason)}</p>
        <p>{d.description}</p>
      </Claim>
      <Claim title={t('disputes.farmerClaim')} who={pick(d.farmer, lang)} tone="border-sky-200 bg-sky-50/50">
        {d.farmerClaim ? <p>{d.farmerClaim}</p> : <p className="italic text-slate-500">{t('disputes.noResponse')}</p>}
      </Claim>
      <ConversationEvidence orderId={o.id} />
      {d.status === 'open' ? (
        <div className="space-y-3">
          <h3 className="font-bold text-slate-900">{t('disputes.resolveTitle')}</h3>
          <Button size="lg" icon={Undo2} variant="danger" onClick={() => onResolve('refund_buyer')} className="w-full">{t('disputes.refund')}</Button>
          <Button size="lg" icon={HandCoins} onClick={() => onResolve('release_farmer')} className="w-full">{t('disputes.release')}</Button>
        </div>
      ) : (
        <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-900">
          {t(`disputes.outcome.${d.resolution}`)} · {t('disputes.resolvedOn', { date: fmtDate(d.resolvedAt, lang) })}
        </p>
      )}
    </>
  )
}

export default function Disputes() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const toast = useToast()
  const queryClient = useQueryClient()
  const [tab, setTab] = useState('open')
  const [openId, setOpenId] = useState(null)
  const [pending, setPending] = useState(null) // resolution awaiting confirmation
  const query = useQuery({ queryKey: ['disputes'], queryFn: getDisputes })

  const resolve = useMutation({
    mutationFn: ({ id, resolution }) => resolveDispute(id, resolution),
    onSuccess: () => {
      ;['disputes', 'orders', 'order', 'adminStats'].forEach((k) => queryClient.invalidateQueries({ queryKey: [k] }))
      setPending(null)
      toast.success(t('disputes.resolvedToast'))
    },
    onError: () => toast.error(t('common.errorTitle')),
  })
  const selected = query.data?.find((d) => d.id === openId)

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">{t('disputes.title')}</h1>
        <p className="mt-1 text-slate-600">{t('disputes.sub')}</p>
      </header>

      <QueryBoundary query={query} loading={<div className="space-y-4"><Skeleton className="h-12" /><Skeleton className="h-32" /><Skeleton className="h-32" /></div>}>
        {(all) => {
          const count = (s) => all.filter((d) => s === 'all' || d.status === s).length
          const tabs = [['open', 'filterOpen'], ['resolved', 'filterResolved'], ['all', 'filterAll']].map(([id, key]) => ({ id, label: t(`disputes.${key}`), count: count(id), highlight: false }))
          const shown = all.filter((d) => tab === 'all' || d.status === tab)
          return (
            <>
              <Tabs tabs={tabs} value={tab} onChange={setTab} label={t('disputes.title')} />
              <div id="tab-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
                {shown.length === 0 ? (
                  <EmptyState icon={Gavel} title={t('disputes.empty')} description={t('disputes.emptyDesc')} />
                ) : (
                  <ul className="space-y-4">
                    {shown.map((d) => (
                      <li key={d.id}>
                        <Card hover className="cursor-pointer">
                          <button type="button" onClick={() => setOpenId(d.id)} className="flex w-full items-start gap-3 text-start">
                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-2xl" aria-hidden>{d.order.emoji}</span>
                            <span className="min-w-0 flex-1">
                              <span className="flex flex-wrap items-center gap-2">
                                <span className="font-bold text-slate-900">{pick({ name: d.order.productName, nameBn: d.order.productNameBn }, lang)}</span>
                                <Badge variant={d.status === 'open' ? 'red' : 'green'}>{t(`disputes.${d.status}`)}</Badge>
                              </span>
                              <span className="block text-sm text-slate-600">{t(`dispute.reasons.${d.reason}`, d.reason)} · {t('disputes.raisedBy', { name: pick(d.buyer, lang) })}</span>
                              <span className="mt-1 block line-clamp-2 text-sm text-slate-500">{d.description}</span>
                            </span>
                            <span className="shrink-0 text-end font-extrabold text-slate-900">{fmtBDT(d.order.total, lang)}</span>
                          </button>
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

      <Drawer open={Boolean(selected)} onClose={() => setOpenId(null)} title={selected ? t('disputes.detailTitle', { id: selected.id.toUpperCase() }) : ''}>
        {selected && <DisputeDetail d={selected} onResolve={setPending} />}
      </Drawer>

      <Modal
        open={Boolean(pending) && Boolean(selected)}
        onClose={() => setPending(null)}
        title={selected ? t(pending === 'refund_buyer' ? 'disputes.confirmRefund' : 'disputes.confirmRelease', { amount: fmtBDT(selected.order.total, lang), name: pick(selected.buyer, lang) }) : ''}
        footer={
          <>
            <Button variant="outline" onClick={() => setPending(null)}>{t('common.cancel')}</Button>
            <Button variant={pending === 'refund_buyer' ? 'danger' : 'primary'} loading={resolve.isPending} onClick={() => resolve.mutate({ id: selected.id, resolution: pending })}>
              {t(pending === 'refund_buyer' ? 'disputes.refund' : 'disputes.release')}
            </Button>
          </>
        }
      >
        <p className="text-slate-600">{t('disputes.confirmDesc')}</p>
      </Modal>
    </div>
  )
}
