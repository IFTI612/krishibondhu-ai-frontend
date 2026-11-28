import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { PlusCircle } from 'lucide-react'
import Button from '../../components/Button'
import Card from '../../components/Card'
import Field, { inputCls } from '../../components/Field'
import ImageUpload from '../../components/ImageUpload'
import { useToast } from '../../components/Toast'
import { useAuthStore } from '../../store/useAuthStore'
import { addProduct, getCropCatalog } from '../../api/products'
import { getDistricts } from '../../api/weather'
import { getPrices } from '../../api/prices'
import { fileToDataUrl } from '../../lib/image'
import { PRICE_KEY, todayIso } from '../../lib/crops'
import { fmtBDT, pick } from '../../lib/format'
import { cn } from '../../lib/cn'

const GRADES = ['A', 'B', 'C']

function validate(v, t) {
  const e = {}
  if (!v.crop) e.crop = t('errors.required')
  if (!(Number(v.quantityKg) > 0)) e.quantityKg = v.quantityKg === '' ? t('errors.required') : t('errors.positive')
  if (!(Number(v.pricePerKg) > 0)) e.pricePerKg = v.pricePerKg === '' ? t('errors.required') : t('errors.positive')
  if (!v.harvestDate) e.harvestDate = t('errors.required')
  else if (v.harvestDate > todayIso()) e.harvestDate = t('errors.futureDate')
  if (!v.district) e.district = t('errors.required')
  return e
}

export default function AddProduct() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const navigate = useNavigate()
  const toast = useToast()
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const [values, setValues] = useState({ crop: '', quantityKg: '', pricePerKg: '', harvestDate: todayIso(), district: user.district, quality: 'A' })
  const [photo, setPhoto] = useState(null)
  const [errors, setErrors] = useState({})

  const crops = useQuery({ queryKey: ['crops'], queryFn: getCropCatalog })
  const districts = useQuery({ queryKey: ['districts'], queryFn: getDistricts })
  const priceKey = PRICE_KEY[values.crop]
  const market = useQuery({ queryKey: ['prices', priceKey], queryFn: () => getPrices(priceKey), enabled: Boolean(priceKey) })

  const submit = useMutation({
    mutationFn: async () => addProduct({ ...values, quantityKg: Number(values.quantityKg), pricePerKg: Number(values.pricePerKg), image: photo ? await fileToDataUrl(photo) : null }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      queryClient.invalidateQueries({ queryKey: ['myProducts'] })
      toast.success(t('product.success'))
      navigate('/farmer/products')
    },
    onError: () => toast.error(t('product.failed')),
  })

  const set = (key) => (e) => {
    setValues((v) => ({ ...v, [key]: e.target.value }))
    if (errors[key]) setErrors((x) => ({ ...x, [key]: undefined }))
  }
  const onSubmit = (e) => {
    e.preventDefault()
    const found = validate(values, t)
    setErrors(found)
    if (Object.keys(found).length === 0) submit.mutate()
  }
  const est = Number(values.quantityKg) * Number(values.pricePerKg)

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">{t('product.addTitle')}</h1>
        <p className="mt-1 text-slate-600">{t('product.addSub')}</p>
      </header>

      <form onSubmit={onSubmit} noValidate>
        <Card className="space-y-5">
          <Field id="crop" label={t('product.crop')} error={errors.crop}>
            <select id="crop" className={inputCls} value={values.crop} onChange={set('crop')} aria-invalid={Boolean(errors.crop)}>
              <option value="">{t('product.selectCrop')}</option>
              {crops.data?.map((c) => <option key={c.key} value={c.key}>{c.emoji} {pick(c, lang)}</option>)}
            </select>
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="qty" label={t('product.quantity')} error={errors.quantityKg}>
              <input id="qty" type="number" inputMode="numeric" min="1" className={inputCls} value={values.quantityKg} onChange={set('quantityKg')} aria-invalid={Boolean(errors.quantityKg)} />
            </Field>
            <Field id="price" label={t('product.price')} error={errors.pricePerKg} hint={market.data ? t('product.marketPrice', { price: fmtBDT(market.data.today, lang) }) : undefined}>
              <input id="price" type="number" inputMode="decimal" min="1" step="0.5" className={inputCls} value={values.pricePerKg} onChange={set('pricePerKg')} aria-invalid={Boolean(errors.pricePerKg)} />
            </Field>
          </div>
          {est > 0 && <p className="-mt-2 text-sm font-medium text-brand-800">{t('product.estValue', { value: fmtBDT(est, lang) })}</p>}

          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="harvest" label={t('product.harvestDate')} error={errors.harvestDate}>
              <input id="harvest" type="date" max={todayIso()} className={inputCls} value={values.harvestDate} onChange={set('harvestDate')} aria-invalid={Boolean(errors.harvestDate)} />
            </Field>
            <Field id="district-field" label={t('product.district')} error={errors.district}>
              <select id="district-field" className={inputCls} value={values.district} onChange={set('district')} aria-invalid={Boolean(errors.district)}>
                {(districts.data ?? [user.district]).map((d) => <option key={d} value={d}>{t(`districts.${d}`)}</option>)}
              </select>
            </Field>
          </div>

          <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-slate-700">{t('product.quality')}</legend>
            <div className="grid grid-cols-3 gap-3">
              {GRADES.map((g) => (
                <label key={g} className="cursor-pointer">
                  <input type="radio" name="quality" value={g} checked={values.quality === g} onChange={set('quality')} className="peer sr-only" />
                  <span className={cn('flex min-h-14 flex-col items-center justify-center rounded-xl border border-slate-300 bg-white px-2 text-center transition', 'peer-checked:border-brand-700 peer-checked:bg-brand-50 peer-checked:ring-2 peer-checked:ring-brand-200 peer-focus-visible:outline-2 peer-focus-visible:outline-brand-700')}>
                    <span className="font-bold text-slate-900">{t(`product.grade${g}`)}</span>
                    <span className="text-xs text-slate-500">{t(`product.grade${g}Desc`)}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <ImageUpload label={t('product.photo')} value={photo} onChange={setPhoto} camera />

          <Button type="submit" size="lg" icon={PlusCircle} loading={submit.isPending} className="w-full">{t('product.submit')}</Button>
        </Card>
      </form>
    </div>
  )
}
