import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { CheckCircle2, Info, X, XCircle } from 'lucide-react'
import i18n from '../i18n'

const ToastContext = createContext(null)
const ICONS = { success: CheckCircle2, error: XCircle, info: Info }
const TONES = { success: 'text-brand-600', error: 'text-red-600', info: 'text-sky-600' }
let nextId = 0

export function ToastProvider({ children }) {
  const [items, setItems] = useState([])
  const dismiss = useCallback((id) => setItems((list) => list.filter((x) => x.id !== id)), [])
  const push = useCallback((message, type) => {
    const id = ++nextId
    setItems((list) => [...list, { id, message, type }])
    setTimeout(() => dismiss(id), 3500)
  }, [dismiss])

  const api = useMemo(() => ({
    success: (m) => push(m, 'success'),
    error: (m) => push(m, 'error'),
    info: (m) => push(m, 'info'),
    soon: () => push(i18n.t('common.comingSoon'), 'info'),
  }), [push])

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 top-20 z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:end-6 sm:items-end">
        {items.map(({ id, message, type }) => {
          const Icon = ICONS[type]
          return (
            <div key={id} className="pointer-events-auto flex w-full max-w-sm animate-toast items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-lg">
              <Icon className={`h-5 w-5 shrink-0 ${TONES[type]}`} aria-hidden />
              <p className="flex-1 text-sm font-medium text-slate-800">{message}</p>
              <button type="button" onClick={() => dismiss(id)} aria-label={i18n.t('common.dismiss')} className="rounded-md p-1 text-slate-400 hover:text-slate-700">
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
