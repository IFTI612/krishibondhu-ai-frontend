import { lazy, Suspense, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { LayoutGrid, Map as MapIcon, Search, SlidersHorizontal, Store } from 'lucide-react'
import Button from '../../components/Button'
import Card from '../../components/Card'
import EmptyState from '../../components/EmptyState'
import { inputCls } from '../../components/Field'
import QueryBoundary from '../../components/QueryBoundary'
import { Skeleton } from '../../components/Spinner'
import ProductCard from '../../components/business/ProductCard'
import FilterPanel, { EMPTY_FILTERS } from '../../components/business/FilterPanel'
import { getProducts } from '../../api/products'
import { getDistricts } from '../../api/weather'
import { fmtNum } from '../../lib/format'
import { cn } from '../../lib/cn'

// Leaflet is loaded only when the map view is opened.
const ProductMap = lazy(() => import('../../components/map/ProductMap'))

export default function Browse() {
  const { t, i18n } = useTranslation()
  const [q, setQ] = useState('')
  const [debouncedQ, setDebouncedQ] = useState('')
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [sort, setSort] = useState('newest')
  const [view, setView] = useState('grid')
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    const id = setTimeout(() => setDebouncedQ(q), 300)
    return () => clearTimeout(id)
  }, [q])

  const params = {
    q: debouncedQ, sort, category: filters.category || undefined, location: filters.location || undefined,
    minPrice: filters.minPrice === '' ? undefined : Number(filters.minPrice),
    maxPrice: filters.maxPrice === '' ? undefined : Number(filters.maxPrice),
    verifiedOnly: filters.verifiedOnly,
  }
  const products = useQuery({ queryKey: ['products', params], queryFn: () => getProducts(params), placeholderData: keepPreviousData })
  const districts = useQuery({ queryKey: ['districts'], queryFn: getDistricts })
  const dirty = JSON.stringify(filters) !== JSON.stringify(EMPTY_FILTERS)
  const clear = () => { setFilters(EMPTY_FILTERS); setQ('') }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">{t('browse.title')}</h1>
        <p className="mt-1 text-slate-600">{t('browse.sub')}</p>
      </header>

      <Card className="space-y-4">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" aria-hidden />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('browse.search')} aria-label={t('browse.search')} className={cn(inputCls, 'ps-10')} />
          </div>
          <select aria-label={t('browse.sort')} value={sort} onChange={(e) => setSort(e.target.value)} className={cn(inputCls, 'md:w-56')}>
            <option value="newest">{t('browse.sortNewest')}</option>
            <option value="priceAsc">{t('browse.sortPriceAsc')}</option>
            <option value="priceDesc">{t('browse.sortPriceDesc')}</option>
          </select>
          <Button variant="outline" icon={SlidersHorizontal} aria-expanded={showFilters} onClick={() => setShowFilters((v) => !v)} className="lg:hidden">{t('browse.filters')}</Button>
        </div>
        <div className={cn(showFilters ? 'block' : 'hidden', 'lg:block')}>
          <FilterPanel filters={filters} onChange={setFilters} districts={districts.data} dirty={dirty} onClear={clear} />
        </div>
      </Card>

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-600" aria-live="polite">{products.data && t('browse.results', { count: products.data.length, n: fmtNum(products.data.length, i18n.language) })}</p>
        <div className="flex rounded-xl border border-slate-300 bg-white p-1" role="group">
          {[['grid', LayoutGrid, 'browse.grid'], ['map', MapIcon, 'browse.map']].map(([id, Icon, label]) => (
            <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)} className={cn('flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold transition', view === id ? 'bg-brand-700 text-white' : 'text-slate-600 hover:bg-slate-100')}>
              <Icon className="h-4 w-4" aria-hidden />{t(label)}
            </button>
          ))}
        </div>
      </div>

      <QueryBoundary
        query={products}
        loading={<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-80" />)}</div>}
        isEmpty={(list) => list.length === 0}
        empty={<EmptyState icon={Store} title={t('browse.emptyTitle')} description={t('browse.emptyDesc')} action={<Button variant="secondary" onClick={clear}>{t('browse.clear')}</Button>} />}
      >
        {(list) => view === 'map' ? (
          <Suspense fallback={<Skeleton className="h-[28rem]" />}><ProductMap products={list} /></Suspense>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}
          </ul>
        )}
      </QueryBoundary>
    </div>
  )
}
