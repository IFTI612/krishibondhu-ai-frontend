import { useEffect, useId } from 'react'
import { useTranslation } from 'react-i18next'
import { X } from 'lucide-react'

// Right-side slide-over panel (full width on phones). Closes on Escape or backdrop click.
export default function Drawer({ open, onClose, title, children }) {
  const { t } = useTranslation()
  const titleId = useId()
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50">
      <button type="button" aria-label={t('common.close')} className="absolute inset-0 bg-slate-900/50" onClick={onClose} />
      <aside role="dialog" aria-modal="true" aria-labelledby={titleId} className="absolute inset-y-0 end-0 flex w-full max-w-xl animate-drawer-in flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <h2 id={titleId} className="text-xl font-bold text-slate-900">{title}</h2>
          <button type="button" onClick={onClose} aria-label={t('common.close')} className="-me-2 flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" aria-hidden /></button>
        </div>
        <div className="flex-1 space-y-6 overflow-y-auto p-5">{children}</div>
      </aside>
    </div>
  )
}
