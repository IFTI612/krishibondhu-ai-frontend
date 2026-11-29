import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import Button from '../Button'
import Field, { inputCls } from '../Field'
import Modal from '../Modal'
import { useToast } from '../Toast'
import { raiseDispute } from '../../api/orders'

const REASONS = ['quality', 'quantity', 'late', 'other']

export default function DisputeModal({ open, orderId, onClose }) {
  const { t } = useTranslation()
  const toast = useToast()
  const queryClient = useQueryClient()
  const [reason, setReason] = useState('quality')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  useEffect(() => { if (open) { setReason('quality'); setDescription(''); setError('') } }, [open])

  const submit = useMutation({
    mutationFn: () => raiseDispute(orderId, reason, description.trim()),
    onSuccess: () => {
      ;['order', 'orders', 'disputes', 'adminStats'].forEach((k) => queryClient.invalidateQueries({ queryKey: [k] }))
      toast.success(t('dispute.sent'))
      onClose()
    },
    onError: () => toast.error(t('common.errorTitle')),
  })

  const onSubmit = (e) => {
    e.preventDefault()
    if (description.trim().length < 10) return setError(t('dispute.error'))
    return submit.mutate()
  }

  return (
    <Modal open={open} onClose={onClose} title={t('dispute.title')}>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <p className="text-sm text-slate-600">{t('dispute.desc')}</p>
        <Field id="dispute-reason" label={t('dispute.reason')}>
          <select id="dispute-reason" className={inputCls} value={reason} onChange={(e) => setReason(e.target.value)}>
            {REASONS.map((r) => <option key={r} value={r}>{t(`dispute.reasons.${r}`)}</option>)}
          </select>
        </Field>
        <Field id="dispute-desc" label={t('dispute.description')} error={error}>
          <textarea id="dispute-desc" rows={4} className={`${inputCls} py-2`} placeholder={t('dispute.placeholder')} value={description} onChange={(e) => { setDescription(e.target.value); setError('') }} aria-invalid={Boolean(error)} />
        </Field>
        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" variant="danger" loading={submit.isPending}>{t('dispute.submit')}</Button>
        </div>
      </form>
    </Modal>
  )
}
