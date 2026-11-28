import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import Button from '../Button'
import Field, { inputCls } from '../Field'
import Modal from '../Modal'
import { useToast } from '../Toast'
import ProductImage from '../ProductImage'
import { updateProduct } from '../../api/products'
import { pick } from '../../lib/format'

// Edit price and available quantity of a listing.
export default function EditProductModal({ product, onClose }) {
  const { t, i18n } = useTranslation()
  const toast = useToast()
  const queryClient = useQueryClient()
  const [price, setPrice] = useState('')
  const [qty, setQty] = useState('')
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (product) { setPrice(String(product.pricePerKg)); setQty(String(product.quantityKg)); setErrors({}) }
  }, [product])

  const save = useMutation({
    mutationFn: () => updateProduct(product.id, { pricePerKg: Number(price), quantityKg: Number(qty) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myProducts'] })
      queryClient.invalidateQueries({ queryKey: ['products'] })
      toast.success(t('product.updated'))
      onClose()
    },
    onError: () => toast.error(t('product.failed')),
  })

  const submit = (e) => {
    e.preventDefault()
    const found = {}
    if (!(Number(price) > 0)) found.price = t('errors.positive')
    if (!(Number(qty) >= 0) || qty === '') found.qty = t('errors.positive')
    setErrors(found)
    if (Object.keys(found).length === 0) save.mutate()
  }

  return (
    <Modal open={Boolean(product)} onClose={onClose} title={t('product.editTitle')}>
      {product && (
        <form onSubmit={submit} noValidate className="space-y-4">
          <div className="flex items-center gap-3">
            <ProductImage product={product} className="h-14 w-14" emojiSize="text-3xl" />
            <p className="font-bold text-slate-900">{pick(product, i18n.language)}</p>
          </div>
          <Field id="edit-price" label={t('product.price')} error={errors.price}>
            <input id="edit-price" type="number" inputMode="decimal" step="0.5" className={inputCls} value={price} onChange={(e) => setPrice(e.target.value)} aria-invalid={Boolean(errors.price)} />
          </Field>
          <Field id="edit-qty" label={t('product.quantity')} error={errors.qty}>
            <input id="edit-qty" type="number" inputMode="numeric" className={inputCls} value={qty} onChange={(e) => setQty(e.target.value)} aria-invalid={Boolean(errors.qty)} />
          </Field>
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={onClose}>{t('common.cancel')}</Button>
            <Button type="submit" loading={save.isPending}>{t('common.save')}</Button>
          </div>
        </form>
      )}
    </Modal>
  )
}
