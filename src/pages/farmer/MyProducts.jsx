import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { MapPin, Pause, Pencil, Play, PlusCircle, Package, Trash2 } from 'lucide-react'
import Button from '../../components/Button'
import Card from '../../components/Card'
import Badge from '../../components/Badge'
import EmptyState from '../../components/EmptyState'
import Modal from '../../components/Modal'
import ProductImage from '../../components/ProductImage'
import QueryBoundary from '../../components/QueryBoundary'
import { Skeleton } from '../../components/Spinner'
import { useToast } from '../../components/Toast'
import EditProductModal from '../../components/farmer/EditProductModal'
import { useAuthStore } from '../../store/useAuthStore'
import { deleteProduct, getMyProducts, updateProduct } from '../../api/products'
import { fmtBDT, fmtDate, fmtNum, pick } from '../../lib/format'

function statusOf(p) {
  if (p.quantityKg <= 0) return { key: 'soldOut', variant: 'neutral' }
  return p.status === 'paused' ? { key: 'paused', variant: 'amber' } : { key: 'active', variant: 'green' }
}

export default function MyProducts() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const toast = useToast()
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const query = useQuery({ queryKey: ['myProducts', user.id], queryFn: getMyProducts })
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['myProducts'] })
    queryClient.invalidateQueries({ queryKey: ['products'] })
  }

  const toggle = useMutation({
    mutationFn: (p) => updateProduct(p.id, { status: p.status === 'paused' ? 'active' : 'paused' }),
    onSuccess: (p) => { refresh(); toast.success(t(p.status === 'paused' ? 'product.pausedToast' : 'product.resumedToast')) },
    onError: () => toast.error(t('product.failed')),
  })
  const remove = useMutation({
    mutationFn: (p) => deleteProduct(p.id),
    onSuccess: () => { refresh(); setDeleting(null); toast.success(t('product.deleted')) },
    onError: () => toast.error(t('product.failed')),
  })

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">{t('product.myTitle')}</h1>
          <p className="mt-1 text-slate-600">{t('product.mySub')}</p>
        </div>
        <Button to="/farmer/products/new" icon={PlusCircle}>{t('product.addNew')}</Button>
      </header>

      <QueryBoundary
        query={query}
        loading={<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-60" />)}</div>}
        isEmpty={(list) => list.length === 0}
        empty={<EmptyState icon={Package} title={t('product.emptyTitle')} description={t('product.emptyDesc')} action={<Button to="/farmer/products/new" icon={PlusCircle}>{t('product.addNew')}</Button>} />}
      >
        {(list) => (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((p) => {
              const st = statusOf(p)
              return (
                <li key={p.id}>
                  <Card className="flex h-full flex-col gap-4">
                    <div className="flex gap-3">
                      <ProductImage product={p} />
                      <div className="min-w-0 flex-1">
                        <h2 className="truncate text-lg font-bold text-slate-900">{pick(p, lang)}</h2>
                        <p className="text-xl font-extrabold text-brand-800">{fmtBDT(p.pricePerKg, lang)}<span className="text-sm font-medium text-slate-500"> / {t('units.kg')}</span></p>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          <Badge variant={st.variant}>{t(`product.status.${st.key}`)}</Badge>
                          <Badge variant="blue">{t(`product.grade${p.quality}`)}</Badge>
                        </div>
                      </div>
                    </div>
                    <dl className="space-y-1 text-sm text-slate-600">
                      <div>{t('product.available', { qty: fmtNum(p.quantityKg, lang) })}</div>
                      <div className="flex items-center gap-1"><MapPin className="h-4 w-4 text-slate-400" aria-hidden />{t(`districts.${p.district}`)}</div>
                      <div>{t('product.harvested', { date: fmtDate(p.harvestDate, lang) })}</div>
                    </dl>
                    <div className="mt-auto flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                      <Button variant="outline" icon={Pencil} onClick={() => setEditing(p)} className="flex-1">{t('common.edit')}</Button>
                      <Button variant="outline" icon={p.status === 'paused' ? Play : Pause} onClick={() => toggle.mutate(p)} disabled={toggle.isPending || p.quantityKg <= 0} className="flex-1">
                        {p.status === 'paused' ? t('common.resume') : t('common.pause')}
                      </Button>
                      <Button variant="ghost" icon={Trash2} onClick={() => setDeleting(p)} aria-label={`${t('common.delete')}: ${pick(p, lang)}`} className="text-red-600 hover:bg-red-50" />
                    </div>
                  </Card>
                </li>
              )
            })}
          </ul>
        )}
      </QueryBoundary>

      <EditProductModal product={editing} onClose={() => setEditing(null)} />
      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title={t('product.deleteTitle')}
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleting(null)}>{t('common.cancel')}</Button>
            <Button variant="danger" icon={Trash2} loading={remove.isPending} onClick={() => remove.mutate(deleting)}>{t('common.delete')}</Button>
          </>
        }
      >
        <p className="text-slate-600">{t('product.deleteDesc')}</p>
      </Modal>
    </div>
  )
}
