import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Send } from 'lucide-react'
import Modal from '../Modal'
import Button from '../Button'
import Stepper from '../Stepper'
import PriceCheck from './PriceCheck'
import { fmtBDT, fmtNum, pick } from '../../lib/format'
import { cn } from '../../lib/cn'

const PRESETS = [100, 500, 1000]

// Price offer or counter-offer: two big number boxes, one-tap quantities, a live fair-price check and the total.
// product needs { emoji, name, nameBn, crop, pricePerKg (listed), quantityKg (in stock) }.
export default function OfferSheet({ open, onClose, title, ...form }) {
  const { t } = useTranslation()
  return (
    <Modal open={open} onClose={onClose} title={title ?? t('chat.offer.title')}>
      {open && <OfferForm {...form} />}
    </Modal>
  )
}

function OfferForm({ product: p, initial, submitLabel, onSubmit, pending, error }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const id = useId()
  const [price, setPrice] = useState(String(initial?.pricePerKg ?? p.pricePerKg))
  const [qty, setQty] = useState(String(Math.min(initial?.quantityKg ?? 100, p.quantityKg)))
  const n = Number(price)
  const q = Number(qty)
  const priceOk = Number.isInteger(n) && n >= 1
  const qtyOk = Number.isInteger(q) && q >= 1 && q <= p.quantityKg
  const presets = [...PRESETS.filter((v) => v < p.quantityKg), p.quantityKg]

  const submit = (e) => {
    e.preventDefault()
    if (priceOk && qtyOk) onSubmit({ pricePerKg: n, quantityKg: q })
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
        <span className="text-4xl" aria-hidden>{p.emoji}</span>
        <div className="min-w-0">
          <p className="truncate font-bold text-slate-900">{pick(p, lang)}</p>
          <p className="text-sm text-slate-500">{t('chat.perKgStock', { price: fmtBDT(p.pricePerKg, lang), qty: fmtNum(p.quantityKg, lang) })}</p>
        </div>
      </div>

      <div>
        <label htmlFor={`${id}-price`} className="mb-1.5 block text-sm font-semibold text-slate-700">{t('chat.offer.price')}</label>
        <Stepper id={`${id}-price`} label={t('chat.offer.price')} value={price} onChange={setPrice} prefix="৳" suffix={`/${t('units.kg')}`} invalid={!priceOk} />
        {!priceOk && <p role="alert" className="mt-1.5 text-sm text-red-600">{t('errors.positive')}</p>}
        {priceOk && <PriceCheck price={n} crop={p.crop} className="mt-2" />}
      </div>

      <div>
        <label htmlFor={`${id}-qty`} className="mb-1.5 block text-sm font-semibold text-slate-700">{t('chat.offer.qty')}</label>
        <Stepper id={`${id}-qty`} label={t('chat.offer.qty')} value={qty} onChange={setQty} step={50} max={p.quantityKg} suffix={t('units.kg')} invalid={!qtyOk} />
        <div className="mt-2 flex flex-wrap gap-2">
          {presets.map((v) => (
            <button
              key={v} type="button" aria-pressed={q === v} onClick={() => setQty(String(v))}
              className={cn('min-h-11 rounded-full border px-4 text-sm font-semibold', q === v ? 'border-brand-700 bg-brand-700 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50')}
            >
              {v === p.quantityKg ? t('chat.offer.all', { qty: fmtNum(v, lang) }) : `${fmtNum(v, lang)} ${t('units.kg')}`}
            </button>
          ))}
        </div>
        {!qtyOk && <p role="alert" className="mt-1.5 text-sm text-red-600">{t('detail.qtyError', { max: fmtNum(p.quantityKg, lang) })}</p>}
      </div>

      <p className="flex items-center justify-between rounded-xl bg-brand-50 px-4 py-3">
        <span className="font-medium text-brand-900">{t('detail.total')}</span>
        <span className="text-2xl font-extrabold text-brand-900">{priceOk && qtyOk ? fmtBDT(n * q, lang) : '—'}</span>
      </p>
      {error && <p role="alert" className="text-sm text-red-600">{t('chat.sendFailed')}</p>}
      <Button type="submit" size="lg" icon={Send} loading={pending} disabled={!priceOk || !qtyOk} className="w-full">
        {submitLabel ?? t('chat.offer.send')}
      </Button>
    </form>
  )
}
