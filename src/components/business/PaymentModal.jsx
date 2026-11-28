import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertTriangle, Lock, ShieldCheck } from 'lucide-react'
import Button from '../Button'
import Modal from '../Modal'
import Spinner from '../Spinner'
import PaymentMethodPicker from './PaymentMethodPicker'
import { fmtBDT } from '../../lib/format'

// MOCK payment: confirm -> processing animation (while `pending`) -> parent closes it on success.
// Pass onMethodChange to let the buyer pick the method here (used for "Pay now" on accepted orders).
export default function PaymentModal({ open, amount, method, onMethodChange, onConfirm, onClose, pending, error }) {
  const { t, i18n } = useTranslation()
  const [step, setStep] = useState(0)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (!pending) { setStep(0); setProgress(0); return undefined }
    const stepTimer = setInterval(() => setStep((s) => Math.min(s + 1, 2)), 800)
    const barTimer = setInterval(() => setProgress((p) => Math.min(p + 4, 95)), 100)
    return () => { clearInterval(stepTimer); clearInterval(barTimer) }
  }, [pending])

  return (
    <Modal open={open} onClose={pending ? () => {} : onClose} title={t('pay.title')}>
      <div className="space-y-5">
        <div className="rounded-xl bg-slate-50 p-4 text-center">
          <p className="text-sm text-slate-500">{t('pay.amount')}</p>
          <p className="text-3xl font-extrabold text-slate-900">{fmtBDT(amount, i18n.language)}</p>
        </div>

        {pending ? (
          <div className="space-y-4 py-2 text-center" role="status">
            <Spinner size="lg" />
            <p className="font-semibold text-slate-800">{t(`pay.step${step + 1}`, { method: t(`pay.methods.${method}`) })}</p>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-brand-600 transition-all duration-200" style={{ width: `${progress}%` }} />
            </div>
          </div>
        ) : (
          <>
            {onMethodChange ? (
              <div>
                <p className="mb-2 text-sm font-medium text-slate-700">{t('pay.choose')}</p>
                <PaymentMethodPicker value={method} onChange={onMethodChange} name="modal-method" />
              </div>
            ) : (
              <p className="text-center text-sm text-slate-600">{t('pay.paying')}: <span className="font-bold text-slate-900">{t(`pay.methods.${method}`)}</span></p>
            )}
            <p className="flex items-start gap-2 rounded-xl bg-brand-50 px-3 py-2 text-sm text-brand-900">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />{t('checkout.escrowNote')}
            </p>
            {error && <p role="alert" className="flex items-center gap-2 text-sm text-red-600"><AlertTriangle className="h-4 w-4" aria-hidden />{t('pay.failed')}</p>}
            <Button size="lg" icon={Lock} onClick={onConfirm} className="w-full">{t('pay.confirm')}</Button>
            <p className="text-center text-xs text-slate-400">{t('pay.demo')}</p>
          </>
        )}
      </div>
    </Modal>
  )
}
