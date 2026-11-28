import { useTranslation } from 'react-i18next'
import { X } from 'lucide-react'
import Button from '../Button'
import Field, { inputCls } from '../Field'

export const CATEGORIES = ['vegetable', 'grain', 'fruit', 'fiber']
export const EMPTY_FILTERS = { category: '', location: '', minPrice: '', maxPrice: '', verifiedOnly: false }

export default function FilterPanel({ filters, onChange, districts = [], dirty, onClear }) {
  const { t } = useTranslation()
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Field id="f-category" label={t('browse.category')}>
        <select id="f-category" className={inputCls} value={filters.category} onChange={set('category')}>
          <option value="">{t('categories.all')}</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{t(`categories.${c}`)}</option>)}
        </select>
      </Field>
      <Field id="f-district" label={t('browse.district')}>
        <select id="f-district" className={inputCls} value={filters.location} onChange={set('location')}>
          <option value="">{t('browse.allDistricts')}</option>
          {districts.map((d) => <option key={d} value={d}>{t(`districts.${d}`)}</option>)}
        </select>
      </Field>
      <Field id="f-min" label={t('browse.minPrice')}>
        <input id="f-min" type="number" inputMode="decimal" min="0" className={inputCls} value={filters.minPrice} onChange={set('minPrice')} />
      </Field>
      <Field id="f-max" label={t('browse.maxPrice')}>
        <input id="f-max" type="number" inputMode="decimal" min="0" className={inputCls} value={filters.maxPrice} onChange={set('maxPrice')} />
      </Field>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 sm:col-span-2">
        <input type="checkbox" checked={filters.verifiedOnly} onChange={set('verifiedOnly')} className="h-5 w-5 rounded border-slate-300 accent-brand-700" />
        <span className="text-sm font-medium text-slate-700">{t('browse.verifiedOnly')}</span>
      </label>
      {dirty && (
        <div className="sm:col-span-2 sm:text-end">
          <Button variant="ghost" icon={X} onClick={onClear}>{t('browse.clear')}</Button>
        </div>
      )}
    </div>
  )
}
