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
