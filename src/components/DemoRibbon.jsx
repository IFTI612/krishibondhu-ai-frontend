import { useTranslation } from 'react-i18next'
import { FlaskConical } from 'lucide-react'
import { cn } from '../lib/cn'

export default function DemoRibbon({ className }) {
  const { t } = useTranslation()
  return (
    <div className={cn('flex items-center justify-center gap-2 bg-accent-100 px-4 py-2 text-center text-xs font-medium text-accent-800', className)}>
      <FlaskConical className="h-3.5 w-3.5 shrink-0" aria-hidden />
      {t('ribbon.text')}
    </div>
  )
}
