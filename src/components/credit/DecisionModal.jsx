import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import Button from '../Button'
import Field, { inputCls } from '../Field'
import Modal from '../Modal'
import { useToast } from '../Toast'
import { decideLoan } from '../../api/credit'
import { fmtBDT } from '../../lib/format'

const REASONS = ['lowScore', 'incomplete', 'other']

// mode: 'approve' (choose an amount up to the amount requested) or 'decline' (choose a reason).
export default function DecisionModal({ loan, mode, onClose, onDone }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const toast = useToast()
  const queryClient = useQueryClient()
  const [amount, setAmount] = useState('')
  const [reason, setReason] = useState('lowScore')
  const [error, setError] = useState('')
  useEffect(() => { if (loan) { setAmount(String(loan.amount)); setReason('lowScore'); setError('') } }, [loan, mode])

  const decide = useMutation({
    mutationFn: () => decideLoan(loan.id, mode, mode === 'approve' ? { amount: Number(amount) } : { reason }),
    onSuccess: () => {
      ;['loans', 'bankStats', 'myLoans', 'creditScore'].forEach((k) => queryClient.invalidateQueries({ queryKey: [k] }))
      toast.success(t(mode === 'approve' ? 'bank.approvedToast' : 'bank.declinedToast'))
      onDone()
    },
    onError: () => toast.error(t('common.errorTitle')),
  })
  const submit = (e) => {
    e.preventDefault()
    if (mode === 'approve' && (!(Number(amount) > 0) || Number(amount) > loan.amount)) return setError(t('credit.amountErr', { max: fmtBDT(loan.amount, lang) }))
    return decide.mutate()
  }

  return (
    <Modal open={Boolean(loan) && Boolean(mode)} onClose={onClose} title={t(mode === 'approve' ? 'bank.approveTitle' : 'bank.declineTitle')}>
      <form onSubmit={submit} noValidate className="space-y-4">
        {mode === 'approve' ? (
          <Field id="approve-amount" label={t('bank.approveAmount')} error={error} hint={loan && t('bank.approveHint', { max: fmtBDT(loan.amount, lang) })}>
            <input id="approve-amount" type="number" inputMode="numeric" className={inputCls} value={amount} onChange={(e) => { setAmount(e.target.value); setError('') }} aria-invalid={Boolean(error)} />
          </Field>
        ) : (
          <Field id="decline-reason" label={t('bank.declineReason')}>
            <select id="decline-reason" className={inputCls} value={reason} onChange={(e) => setReason(e.target.value)}>
              {REASONS.map((r) => <option key={r} value={r}>{t(`credit.declineReasons.${r}`)}</option>)}
            </select>
          </Field>
        )}
        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" variant={mode === 'approve' ? 'primary' : 'danger'} loading={decide.isPending}>{t(mode === 'approve' ? 'bank.approve' : 'bank.decline')}</Button>
        </div>
      </form>
    </Modal>
  )
}
