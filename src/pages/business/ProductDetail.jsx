import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useMutation, useQuery } from '@tanstack/react-query'
import { ArrowLeft, Boxes, CalendarDays, HandCoins, MapPin, Medal, PackageSearch, ShoppingCart } from 'lucide-react'
import Button from '../../components/Button'
import Badge from '../../components/Badge'
import Card from '../../components/Card'
import EmptyState from '../../components/EmptyState'
import Field, { inputCls } from '../../components/Field'
import ProductImage from '../../components/ProductImage'
import QueryBoundary from '../../components/QueryBoundary'
import { Skeleton } from '../../components/Spinner'
import FarmerCard from '../../components/business/FarmerCard'
import BulkRequestModal from '../../components/business/BulkRequestModal'
import MessageButton from '../../components/chat/MessageButton'
import OfferSheet from '../../components/chat/OfferSheet'
import { useToast } from '../../components/Toast'
import { getProduct } from '../../api/products'
import { sendMessage, startConversation } from '../../api/messages'
import { fmtBDT, fmtDate, fmtNum, pick } from '../../lib/format'

function Fact({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700"><Icon className="h-5 w-5" aria-hidden /></span>
      <div><p className="text-xs text-slate-500">{label}</p><p className="font-semibold text-slate-900">{children}</p></div>
    </div>
  )
}

function Detail({ p }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const navigate = useNavigate()
  const [qty, setQty] = useState(String(Math.min(100, p.quantityKg)))
  const [bulkOpen, setBulkOpen] = useState(false)
  const [offerOpen, setOfferOpen] = useState(false)
  const toast = useToast()
  // A price offer opens (or reuses) the chat with the farmer, posts the offer there and shows the chat.
  const offer = useMutation({
    mutationFn: async (o) => {
      const { id } = await startConversation({ otherId: p.farmer.id, productId: p.id })
      await sendMessage(id, { type: 'offer', productId: p.id, ...o })
      return id
    },
    onSuccess: (id) => navigate(`/business/messages/${id}`),
    onError: () => toast.error(t('chat.sendFailed')),
  })
  const n = Number(qty)
  const valid = Number.isInteger(n) && n >= 1 && n <= p.quantityKg
  const error = qty !== '' && !valid ? t('detail.qtyError', { max: fmtNum(p.quantityKg, lang) }) : undefined

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="space-y-4 lg:col-span-3">
        {/* Gallery: main image (extra photos would appear as thumbnails once listings carry several) */}
        <ProductImage product={p} className="aspect-[4/3] w-full" emojiSize="text-9xl" rounded="rounded-2xl" />
        <Card className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{pick(p, lang)}</h1>
            <Badge variant="blue">{t(`product.grade${p.quality}`)}</Badge>
          </div>
          <p className="text-4xl font-extrabold text-brand-800">{fmtBDT(p.pricePerKg, lang)}<span className="text-base font-medium text-slate-500"> / {t('units.kg')}</span></p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Fact icon={Boxes} label={t('detail.available')}>{fmtNum(p.quantityKg, lang)} {t('units.kg')}</Fact>
            <Fact icon={Medal} label={t('detail.grade')}>{t(`product.grade${p.quality}`)}</Fact>
            <Fact icon={CalendarDays} label={t('detail.harvest')}>{fmtDate(p.harvestDate, lang)}</Fact>
            <Fact icon={MapPin} label={t('detail.location')}>{t(`districts.${p.district}`)}</Fact>
          </div>
        </Card>
      </div>

      <div className="space-y-4 lg:col-span-2">
        <Card className="space-y-4">
          <Field id="order-qty" label={t('detail.quantityLabel')} error={error} hint={t('detail.maxHint', { max: fmtNum(p.quantityKg, lang) })}>
            <input id="order-qty" type="number" inputMode="numeric" min="1" max={p.quantityKg} className={inputCls} value={qty} onChange={(e) => setQty(e.target.value)} aria-invalid={Boolean(error)} />
          </Field>
          <div className="flex items-center justify-between rounded-xl bg-brand-50 px-4 py-3">
            <span className="font-medium text-brand-900">{t('detail.total')}</span>
            <span className="text-2xl font-extrabold text-brand-900">{valid ? fmtBDT(n * p.pricePerKg, lang) : '—'}</span>
          </div>
          <Button size="lg" icon={ShoppingCart} disabled={!valid} onClick={() => navigate(`/business/checkout/${p.id}?qty=${n}`)} className="w-full">{t('detail.placeOrder')}</Button>
          <Button variant="secondary" size="lg" icon={HandCoins} disabled={!p.farmer || p.status !== 'active'} onClick={() => { offer.reset(); setOfferOpen(true) }} className="w-full">{t('chat.makeOffer')}</Button>
          <Button variant="outline" size="lg" onClick={() => setBulkOpen(true)} className="w-full">{t('detail.bulk')}</Button>
        </Card>
        {p.farmer && (
          <FarmerCard farmer={p.farmer}>
            <MessageButton otherId={p.farmer.id} productId={p.id} size="lg" className="w-full">{t('chat.messageFarmer')}</MessageButton>
          </FarmerCard>
        )}
      </div>
      {p.farmer && <BulkRequestModal open={bulkOpen} product={p} onClose={() => setBulkOpen(false)} />}
      {p.farmer && (
        <OfferSheet
          open={offerOpen} onClose={() => setOfferOpen(false)} product={p}
          initial={{ pricePerKg: p.pricePerKg, quantityKg: valid ? n : 100 }}
          pending={offer.isPending} error={offer.isError} onSubmit={(o) => offer.mutate(o)}
        />
      )}
    </div>
  )
}

export default function ProductDetail() {
  const { t } = useTranslation()
  const { id } = useParams()
  const query = useQuery({ queryKey: ['product', id], queryFn: () => getProduct(id) })
  return (
    <div className="space-y-5">
      <Link to="/business" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand-700 hover:underline">
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />{t('detail.back')}
      </Link>
      {query.isError ? <NotFoundProduct /> : (
        <QueryBoundary query={query} loading={<div className="grid gap-6 lg:grid-cols-5"><Skeleton className="h-96 lg:col-span-3" /><Skeleton className="h-96 lg:col-span-2" /></div>}>
          {(p) => <Detail key={p.id} p={p} />}
        </QueryBoundary>
      )}
    </div>
  )
}

function NotFoundProduct() {
  const { t } = useTranslation()
  return <EmptyState icon={PackageSearch} title={t('detail.notFound')} description={t('detail.notFoundDesc')} action={<Button to="/business">{t('detail.back')}</Button>} />
}
