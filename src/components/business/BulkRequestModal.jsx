import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useMutation } from '@tanstack/react-query'
import Button from '../Button'
import Field, { inputCls } from '../Field'
import Modal from '../Modal'
import { useToast } from '../Toast'
import { sendMessage, startConversation } from '../../api/messages'
import { pick } from '../../lib/format'

// A bulk request goes into the chat with the farmer, who answers it with a price offer.
export default function BulkRequestModal({ open, product, onClose }) {
  const { t, i18n } = useTranslation()
  const toast = useToast()
  const navigate = useNavigate()
  const farmer = product.farmer
  const [qty, setQty] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  useEffect(() => { if (open) { setQty(''); setNote(''); setError('') } }, [open])

  const send = useMutation({
    mutationFn: async () => {
      const { id } = await startConversation({ otherId: farmer.id, productId: product.id })
      await sendMessage(id, { type: 'request', productId: product.id, quantityKg: Number(qty), note })
      return id
    },
    onSuccess: (id) => {
      toast.success(t('detail.bulkSent', { name: pick(farmer, i18n.language) }))
      onClose()
      navigate(`/business/messages/${id}`)
    },
    onError: () => toast.error(t('chat.sendFailed')),
  })

  const submit = (e) => {
    e.preventDefault()
    const n = Number(qty)
    if (!(Number.isInteger(n) && n > 0)) return setError(t('errors.positive'))
    return send.mutate()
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
          <Button type="submit" loading={send.isPending}>{t('detail.bulkSend')}</Button>
        </div>
      </form>
    </Modal>
  )
}
