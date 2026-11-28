import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../../lib/cn'

const corner = 'absolute h-6 w-6 border-white/90'

// Photo preview with the scanning overlay (moving scan line, corner brackets, rotating status text).
export default function ScanPreview({ file, scanning }) {
  const { t } = useTranslation()
  const url = useMemo(() => URL.createObjectURL(file), [file])
  const [step, setStep] = useState(0)
  useEffect(() => () => URL.revokeObjectURL(url), [url])
  useEffect(() => {
    if (!scanning) { setStep(0); return undefined }
    const id = setInterval(() => setStep((s) => (s + 1) % 3), 800)
    return () => clearInterval(id)
  }, [scanning])

  return (
    <div className="relative overflow-hidden rounded-xl bg-slate-900">
      <img src={url} alt={t('upload.preview')} className={cn('max-h-80 w-full object-contain transition', scanning && 'brightness-75')} />
      {scanning && (
        <>
          <div className="pointer-events-none absolute inset-0 bg-ai-700/15" aria-hidden />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-1 animate-scan bg-gradient-to-r from-transparent via-violet-300 to-transparent shadow-[0_0_24px_6px_rgba(167,139,250,0.8)]" aria-hidden />
          <span className={cn(corner, 'start-3 top-3 border-s-2 border-t-2')} aria-hidden />
          <span className={cn(corner, 'end-3 top-3 border-e-2 border-t-2')} aria-hidden />
          <span className={cn(corner, 'bottom-3 start-3 border-b-2 border-s-2')} aria-hidden />
          <span className={cn(corner, 'bottom-3 end-3 border-b-2 border-e-2')} aria-hidden />
          <p role="status" className="absolute inset-x-0 bottom-3 mx-auto w-fit rounded-full bg-slate-900/75 px-4 py-1.5 text-sm font-medium text-white">
            {t(`scan.step${step + 1}`)}
          </p>
        </>
      )}
    </div>
  )
}
