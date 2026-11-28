import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, CheckCircle2, ClipboardList, Lock, ShieldCheck, Store } from 'lucide-react'
import Button from '../../components/Button'
import Card from '../../components/Card'
import EmptyState from '../../components/EmptyState'
import Field, { inputCls } from '../../components/Field'
import ProductImage from '../../components/ProductImage'
import QueryBoundary from '../../components/QueryBoundary'
import { Skeleton } from '../../components/Spinner'
import PaymentMethodPicker from '../../components/business/PaymentMethodPicker'
import PaymentModal from '../../components/business/PaymentModal'
import { useAuthStore } from '../../store/useAuthStore'
import { delay } from '../../api/client'
import { getProduct } from '../../api/products'
import { createOrder } from '../../api/orders'
import { fmtBDT, fmtNum, pick } from '../../lib/format'

function Success({ order, name }) {
  const { t, i18n } = useTranslation()
  return (
    <Card className="mx-auto max-w-lg space-y-5 text-center">
      <span className="mx-auto flex h-20 w-20 animate-pop items-center justify-center rounded-full bg-brand-100 text-brand-700"><CheckCircle2 className="h-12 w-12" aria-hidden /></span>
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">{t('checkout.successTitle')}</h1>
        <p className="mt-1 text-sm text-slate-500">{t('checkout.orderId', { id: order.id.toUpperCase() })}</p>
      </div>
      <p className="flex items-center justify-center gap-2 rounded-xl bg-brand-50 px-4 py-3 font-semibold text-brand-900"><ShieldCheck className="h-5 w-5 shrink-0" aria-hidden />{t('checkout.successMsg')}</p>
      <div className="rounded-xl bg-slate-50 p-4 text-start text-sm">
        <p className="font-bold text-slate-900">{pick({ name: order.productName, nameBn: order.productNameBn }, i18n.language)} · {fmtNum(order.quantityKg, i18n.language)} {t('units.kg')}</p>
        <p className="text-slate-600">{fmtBDT(order.total, i18n.language)} · {t(`pay.methods.${order.paymentMethod}`)}</p>
      </div>
      <p className="text-sm text-slate-600">{t('checkout.successDesc', { name })}</p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button to="/business/orders" icon={ClipboardList} className="flex-1">{t('checkout.track')}</Button>
        <Button to="/business" variant="outline" icon={Store} className="flex-1">{t('checkout.keepBrowsing')}</Button>
      </div>
    </Card>
  )
}

function CheckoutForm({ product: p, qty }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const [address, setAddress] = useState(`${pick(user, lang)}, ${t(`districts.${user.district}`)}`)
  const [addressError, setAddressError] = useState('')
  const [method, setMethod] = useState('bKash')
  const [payOpen, setPayOpen] = useState(false)
  const [placed, setPlaced] = useState(null)
  const total = qty * p.pricePerKg

  const place = useMutation({
    // Run the order call and the processing animation together so the animation always has time to play.
    mutationFn: async () => (await Promise.all([createOrder({ productId: p.id, quantityKg: qty, address: address.trim(), paymentMethod: method }), delay(2400)]))[0],
    onSuccess: (order) => {
      ;['orders', 'products', 'product', 'myProducts'].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }))
      setPayOpen(false)
      setPlaced(order)
    },
  })

  if (placed) return <Success order={placed} name={pick(p.farmer, lang)} />
  const badQty = !Number.isInteger(qty) || qty < 1 || qty > p.quantityKg
  if (badQty) return <EmptyState icon={Store} title={t('checkout.unavailable')} description={t('checkout.badQty')} action={<Button to={`/business/products/${p.id}`}>{t('checkout.change')}</Button>} />

  const openPay = () => {
    if (!address.trim()) return setAddressError(t('checkout.addressErr'))
    place.reset()
    return setPayOpen(true)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="space-y-6 lg:col-span-3">
        <Card className="space-y-4">
          <Field id="address" label={t('checkout.delivery')} error={addressError}>
            <textarea id="address" rows={3} className={`${inputCls} py-2`} placeholder={t('checkout.addressPh')} value={address} onChange={(e) => { setAddress(e.target.value); setAddressError('') }} aria-invalid={Boolean(addressError)} />
          </Field>
        </Card>
        <Card className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">{t('checkout.payment')}</h2>
          <PaymentMethodPicker value={method} onChange={setMethod} />
        </Card>
      </div>

      <div className="lg:col-span-2">
        <Card className="space-y-4 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-slate-900">{t('checkout.summary')}</h2>
          <div className="flex items-center gap-3">
            <ProductImage product={p} className="h-16 w-16" emojiSize="text-3xl" />
            <div className="min-w-0">
              <p className="truncate font-bold text-slate-900">{pick(p, lang)}</p>
              <p className="truncate text-sm text-slate-500">{pick(p.farmer, lang)} · {t(`districts.${p.district}`)}</p>
            </div>
          </div>
          <dl className="space-y-2 border-t border-slate-100 pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-slate-600">{t('checkout.qty')}</dt><dd className="font-semibold">{fmtNum(qty, lang)} {t('units.kg')}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-600">{t('checkout.price')}</dt><dd className="font-semibold">{fmtBDT(p.pricePerKg, lang)}</dd></div>
            <div className="flex justify-between border-t border-slate-100 pt-3 text-base"><dt className="font-bold">{t('checkout.total')}</dt><dd className="text-xl font-extrabold text-brand-800">{fmtBDT(total, lang)}</dd></div>
          </dl>
          <p className="flex items-start gap-2 text-sm text-slate-600"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />{t('checkout.escrowNote')}</p>
          <Button size="lg" icon={Lock} onClick={openPay} className="w-full">{t('checkout.pay', { amount: fmtBDT(total, lang) })}</Button>
          <Link to={`/business/products/${p.id}`} className="block text-center text-sm font-semibold text-brand-700 hover:underline">{t('checkout.change')}</Link>
        </Card>
      </div>

      <PaymentModal open={payOpen} amount={total} method={method} pending={place.isPending} error={place.isError} onConfirm={() => place.mutate()} onClose={() => setPayOpen(false)} />
    </div>
  )
}

export default function Checkout() {
  const { t } = useTranslation()
  const { productId } = useParams()
  const [params] = useSearchParams()
  const qty = Number(params.get('qty'))
  const query = useQuery({ queryKey: ['product', productId], queryFn: () => getProduct(productId) })
  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center gap-3">
        <Link to={`/business/products/${productId}`} aria-label={t('detail.back')} className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100"><ArrowLeft className="h-5 w-5 rtl:rotate-180" aria-hidden /></Link>
        <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">{t('checkout.title')}</h1>
      </header>
      {query.isError ? (
        <EmptyState icon={Store} title={t('checkout.unavailable')} action={<Button to="/business">{t('detail.back')}</Button>} />
      ) : (
        <QueryBoundary query={query} loading={<div className="grid gap-6 lg:grid-cols-5"><Skeleton className="h-72 lg:col-span-3" /><Skeleton className="h-72 lg:col-span-2" /></div>}>
          {(p) => <CheckoutForm key={p.id} product={p} qty={qty} />}
        </QueryBoundary>
      )}
    </div>
  )
}
