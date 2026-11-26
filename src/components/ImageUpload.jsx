import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Camera, ImagePlus, X } from 'lucide-react'
import Button from './Button'
import { cn } from '../lib/cn'

// Controlled: value is a File (or null), onChange receives a File (or null).
export default function ImageUpload({ value, onChange, label, camera = false, error, className }) {
  const { t } = useTranslation()
  const fileRef = useRef(null)
  const camRef = useRef(null)
  const [drag, setDrag] = useState(false)
  const preview = useMemo(() => (value ? URL.createObjectURL(value) : null), [value])

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview])

  const pick = (file) => {
    if (file && file.type.startsWith('image/')) onChange(file)
  }
  const openPicker = () => fileRef.current?.click()

  return (
    <div className={className}>
      {label && <p className="mb-1.5 text-sm font-medium text-slate-700">{label}</p>}
      <input ref={fileRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={(e) => pick(e.target.files?.[0])} />
      <input ref={camRef} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} onChange={(e) => pick(e.target.files?.[0])} />

      {preview ? (
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          <img src={preview} alt={t('upload.preview')} className="max-h-72 w-full object-contain" />
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label={t('upload.remove')}
            className="absolute end-2 top-2 flex h-11 w-11 items-center justify-center rounded-full bg-slate-900/70 text-white hover:bg-slate-900"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
          <div className="border-t border-slate-200 bg-white p-2">
            <Button variant="ghost" size="sm" onClick={openPicker}>{t('upload.change')}</Button>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={openPicker}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), openPicker())}
          onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files?.[0]) }}
          className={cn(
            'flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition',
            drag ? 'border-brand-600 bg-brand-50' : 'border-slate-300 bg-white hover:border-brand-500 hover:bg-brand-50/40',
            error && 'border-red-400',
          )}
        >
          <ImagePlus className="h-9 w-9 text-brand-600" aria-hidden />
          <p className="font-semibold text-slate-800">{t('upload.drop')}</p>
          <p className="text-sm text-slate-500">{t('upload.browse')}</p>
          <p className="text-xs text-slate-400">{t('upload.hint')}</p>
          {camera && (
            <Button variant="secondary" icon={Camera} className="mt-2" onClick={(e) => { e.stopPropagation(); camRef.current?.click() }}>
              {t('upload.camera')}
            </Button>
          )}
        </div>
      )}
      {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
    </div>
  )
}
