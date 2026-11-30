import { useRouteError } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AlertTriangle } from 'lucide-react'
import EmptyState from '../components/EmptyState'
import Button from '../components/Button'

// Shown instead of a blank screen if a page throws while rendering.
export default function RouteError() {
  const { t } = useTranslation()
  const error = useRouteError()
  if (error) console.error(error)
  return (
    <div className="mx-auto flex min-h-dvh max-w-lg items-center px-4">
      <EmptyState
        icon={AlertTriangle}
        title={t('common.errorTitle')}
        description={t('common.errorDesc')}
        className="w-full"
        action={<div className="flex flex-wrap justify-center gap-3"><Button onClick={() => window.location.reload()}>{t('common.retry')}</Button><Button to="/" variant="outline">{t('common.backHome')}</Button></div>}
      />
    </div>
  )
}
