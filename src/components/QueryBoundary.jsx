import { useTranslation } from 'react-i18next'
import { AlertTriangle } from 'lucide-react'
import EmptyState from './EmptyState'
import Button from './Button'
import { PageSpinner } from './Spinner'

// Handles the loading / error / empty states of a TanStack query in one place.
export default function QueryBoundary({ query, loading, empty, isEmpty, children }) {
  const { t } = useTranslation()
  if (query.isLoading) return loading ?? <PageSpinner />
  if (query.isError) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title={t('common.errorTitle')}
        description={t('common.errorDesc')}
        action={<Button onClick={() => query.refetch()}>{t('common.retry')}</Button>}
      />
    )
  }
  if (isEmpty?.(query.data)) return empty
  return children(query.data)
}

// Merge several queries into one for QueryBoundary; data is an array in the same order once all have loaded.
export function combineQueries(...qs) {
  return {
    isLoading: qs.some((q) => q.isLoading),
    isError: qs.some((q) => q.isError),
    data: qs.every((q) => q.data) ? qs.map((q) => q.data) : undefined,
    refetch: () => qs.forEach((q) => q.refetch()),
  }
}
