import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '../Button'
import Field, { inputCls } from '../Field'
import Modal from '../Modal'
import { useToast } from '../Toast'
import { pick } from '../../lib/format'

// Mock: a bulk request is not stored yet. Phase 2 backend: POST /api/bulk-requests.
export default function BulkRequestModal({ open, farmer, onClose }) {
  const { t, i18n } = useTranslation()
  const toast = useToast()
  const [qty, setQty] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  useEffect(() => { if (open) { setQty(''); setNote(''); setError('') } }, [open])

  const submit = (e) => {
    e.preventDefault()
    if (!(Number(qty) > 0)) return setError(t('errors.positive'))
    toast.success(t('detail.bulkSent', { name: pick(farmer, i18n.language) }))
    return onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={t('detail.bulkTitle')}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <p className="text-sm text-slate-600">{t('detail.bulkDesc', { name: pick(farmer, i18n.language) })}</p>
        <Field id="bulk-qty" label={t('detail.bulkQty')} error={error}>
          <input id="bulk-qty" type="number" inputMode="numeric" min="1" className={inputCls} value={qty} onChange={(e) => { setQty(e.target.value); setError('') }} aria-invalid={Boolean(error)} />
        </Field>
        <Field id="bulk-note" label={t('detail.bulkNote')}>
          <textarea id="bulk-note" rows={3} className={`${inputCls} py-2`} value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit">{t('detail.bulkSend')}</Button>
        </div>
      </form>
    </Modal>
  )
}
