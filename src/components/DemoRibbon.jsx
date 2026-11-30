import { useTranslation } from 'react-i18next'
import { FlaskConical, RotateCcw } from 'lucide-react'
import { resetDemo } from '../api/client'
import { cn } from '../lib/cn'

export default function DemoRibbon({ className }) {
  const { t } = useTranslation()
  const reset = () => {
    resetDemo()
    window.location.assign('/')
  }
  return (
    <div className={cn('flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-accent-100 px-4 py-2 text-center text-xs font-medium text-accent-800', className)}>
      <span className="flex items-center gap-2">
        <FlaskConical className="h-3.5 w-3.5 shrink-0" aria-hidden />
        {t('ribbon.text')}
      </span>
      <button type="button" onClick={reset} className="inline-flex min-h-8 items-center gap-1 rounded-md px-2 font-semibold underline underline-offset-2 hover:bg-accent-200">
        <RotateCcw className="h-3 w-3" aria-hidden />
        {t('ribbon.reset')}
      </button>
    </div>
  )
}
