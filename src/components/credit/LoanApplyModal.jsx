import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import Button from '../Button'
import Field, { inputCls } from '../Field'
import Modal from '../Modal'
import { useToast } from '../Toast'
import { applyForLoan } from '../../api/credit'
import { PURPOSES, TENURES } from '../../lib/credit'
import { fmtBDT, fmtNum } from '../../lib/format'

export default function LoanApplyModal({ open, limit, onClose }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const toast = useToast()
  const queryClient = useQueryClient()
  const [amount, setAmount] = useState('')
  const [purpose, setPurpose] = useState('inputs')
  const [months, setMonths] = useState('6')
  const [consent, setConsent] = useState(false)
  const [errors, setErrors] = useState({})
  useEffect(() => { if (open) { setAmount(String(Math.min(limit, 10000))); setPurpose('inputs'); setMonths('6'); setConsent(false); setErrors({}) } }, [open, limit])

  const submit = useMutation({
    mutationFn: () => applyForLoan({ amount: Number(amount), purpose, months: Number(months) }),
    onSuccess: () => {
      ;['myLoans', 'creditScore', 'loans', 'bankStats', 'scoredFarmers'].forEach((k) => queryClient.invalidateQueries({ queryKey: [k] }))
      toast.success(t('credit.sent'))
      onClose()
    },
    onError: () => toast.error(t('credit.failed')),
  })

  const onSubmit = (e) => {
    e.preventDefault()
    const found = {}
    if (!(Number(amount) > 0) || Number(amount) > limit) found.amount = t('credit.amountErr', { max: fmtBDT(limit, lang) })
    if (!consent) found.consent = t('credit.consentErr')
    setErrors(found)
    if (Object.keys(found).length === 0) submit.mutate()
  }

  return (
    <Modal open={open} onClose={onClose} title={t('credit.applyTitle')}>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <Field id="loan-amount" label={t('credit.amount')} error={errors.amount} hint={t('credit.amountHint', { max: fmtBDT(limit, lang) })}>
          <input id="loan-amount" type="number" inputMode="numeric" min="1" max={limit} className={inputCls} value={amount} onChange={(e) => { setAmount(e.target.value); setErrors((x) => ({ ...x, amount: undefined })) }} aria-invalid={Boolean(errors.amount)} />
        </Field>
        <Field id="loan-purpose" label={t('credit.purpose')}>
          <select id="loan-purpose" className={inputCls} value={purpose} onChange={(e) => setPurpose(e.target.value)}>
            {PURPOSES.map((p) => <option key={p} value={p}>{t(`credit.purposes.${p}`)}</option>)}
          </select>
        </Field>
        <Field id="loan-months" label={t('credit.months')}>
          <select id="loan-months" className={inputCls} value={months} onChange={(e) => setMonths(e.target.value)}>
            {TENURES.map((m) => <option key={m} value={m}>{t('credit.monthsOption', { n: fmtNum(m, lang) })}</option>)}
          </select>
        </Field>
        <div>
          <label className="flex cursor-pointer items-start gap-3">
            <input id="loan-consent" type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); setErrors((x) => ({ ...x, consent: undefined })) }} className="mt-1 h-5 w-5 shrink-0 rounded border-slate-300 accent-brand-700" aria-invalid={Boolean(errors.consent)} />
            <span className="text-sm text-slate-700">{t('credit.consent')}</span>
          </label>
          {errors.consent && <p role="alert" className="mt-1.5 text-sm text-red-600">{errors.consent}</p>}
        </div>
        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" loading={submit.isPending}>{t('credit.submit')}</Button>
        </div>
      </form>
    </Modal>
  )
}
