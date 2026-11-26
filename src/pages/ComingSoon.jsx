import { useTranslation } from 'react-i18next'
import { Hammer } from 'lucide-react'
import EmptyState from '../components/EmptyState'

// Placeholder for screens built in later phases, so no route is ever dead.
export default function ComingSoon({ titleKey }) {
  const { t } = useTranslation()
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-slate-900">{t(titleKey)}</h1>
      <EmptyState icon={Hammer} title={t('common.comingSoon')} description={t('common.phaseNote')} />
    </div>
  )
}
