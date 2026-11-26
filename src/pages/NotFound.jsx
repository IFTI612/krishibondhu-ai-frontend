import { useTranslation } from 'react-i18next'
import { SearchX } from 'lucide-react'
import EmptyState from '../components/EmptyState'
import Button from '../components/Button'

export default function NotFound() {
  const { t } = useTranslation()
  return (
    <div className="mx-auto flex min-h-dvh max-w-lg items-center px-4">
      <EmptyState icon={SearchX} title={t('common.notFoundTitle')} description={t('common.notFoundDesc')} action={<Button to="/">{t('common.backHome')}</Button>} className="w-full" />
    </div>
  )
}
