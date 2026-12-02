import { useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation } from '@tanstack/react-query'
import { Camera, Loader2, Mic, SendHorizontal, ShieldAlert } from 'lucide-react'
import { useToast } from '../Toast'
import OfferSheet from './OfferSheet'
import QuickReplies from './QuickReplies'
import RecordingBar from './RecordingBar'
import useChatRefresh from '../../hooks/useChatRefresh'
import useRecorder from '../../hooks/useRecorder'
import { sendMessage } from '../../api/messages'
import { isRisky, replyChips } from '../../lib/chat'
import { fileToDataUrl } from '../../lib/image'

const round = 'flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow-sm disabled:opacity-50'

// Bottom of a chat: quick-reply chips, then photo, typed text and a voice-note button (send when there is text).
// Everything a farmer needs works without typing: chips, the 💰 offer sheet, photos and voice notes.
export default function Composer({ conversation: c }) {
  const { t } = useTranslation()
  const toast = useToast()
  const refresh = useChatRefresh()
  const id = useId()
  const fileRef = useRef(null)
  const [text, setText] = useState('')
  const [offerOpen, setOfferOpen] = useState(false)

  const send = useMutation({
    mutationFn: (payload) => sendMessage(c.id, payload),
    onSuccess: (_, payload) => {
      refresh()
      if (payload.type === 'text') setText('')
      if (payload.type === 'offer') setOfferOpen(false)
    },
    onError: () => toast.error(t('chat.sendFailed')),
  })
  const recorder = useRecorder({
    onComplete: ({ dataUrl, duration }) => send.mutate({ type: 'voice', dataUrl, duration }),
    onError: (code) => toast.error(t(`chat.voice.${code}`)),
  })

  const chips = replyChips({ role: c.role, last: c.messages[c.messages.length - 1], product: c.product })
  const risky = isRisky(text)
  const hasText = text.trim().length > 0
  const pickPhoto = () => fileRef.current?.click()

  const onPhoto = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      send.mutate({ type: 'photo', dataUrl: await fileToDataUrl(file, 640) })
    } catch {
      toast.error(t('chat.photoFailed'))
    }
  }
  const submit = (e) => {
    e.preventDefault()
    if (hasText && !send.isPending) send.mutate({ type: 'text', text })
  }

  return (
    <div className="border-t border-slate-200 bg-[#f0f2f5] px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
      {recorder.state === 'idle' && (
        <QuickReplies
          chips={chips} disabled={send.isPending} onOffer={() => { send.reset(); setOfferOpen(true) }} onPhoto={pickPhoto}
          onQuick={(key, params) => send.mutate({ type: 'quick', key, params })}
        />
      )}
      {risky && (
        <p role="alert" className="mb-2 flex items-start gap-1.5 rounded-xl border border-accent-200 bg-accent-50 px-3 py-2 text-sm font-medium text-accent-900">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />{t(`chat.warn.${risky}Mine`)}
        </p>
      )}
      {recorder.state !== 'idle' ? <RecordingBar recorder={recorder} /> : (
        <form onSubmit={submit} className="flex items-end gap-2">
          <button type="button" onClick={pickPhoto} disabled={send.isPending} aria-label={t('chat.photo')} className={`${round} bg-white text-slate-600 hover:bg-slate-50`}>
            <Camera className="h-5 w-5" aria-hidden />
          </button>
          <label htmlFor={id} className="sr-only">{t('chat.inputLabel')}</label>
          <textarea
            id={id} rows={1} maxLength={1000} value={text} placeholder={t('chat.placeholder')}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) submit(e) }}
            className="max-h-32 min-h-12 flex-1 resize-none rounded-3xl border-0 bg-white px-4 py-3 text-base text-slate-900 shadow-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-200"
          />
          {hasText || !recorder.supported ? (
            <button type="submit" disabled={!hasText || send.isPending} aria-label={t('chat.send')} className={`${round} bg-brand-700 text-white hover:bg-brand-800`}>
              {send.isPending ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <SendHorizontal className="h-5 w-5" aria-hidden />}
            </button>
          ) : (
            <button type="button" onClick={recorder.start} disabled={send.isPending} aria-label={t('chat.voice.record')} className={`${round} bg-brand-700 text-white hover:bg-brand-800`}>
              {send.isPending ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <Mic className="h-5 w-5" aria-hidden />}
            </button>
          )}
        </form>
      )}
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPhoto} tabIndex={-1} aria-hidden />
      {c.product && (
        <OfferSheet
          open={offerOpen} onClose={() => setOfferOpen(false)} product={c.product}
          initial={{ pricePerKg: c.product.pricePerKg, quantityKg: Math.min(500, c.product.quantityKg) }}
          pending={send.isPending} error={send.isError}
          onSubmit={(offer) => send.mutate({ type: 'offer', productId: c.product.id, ...offer })}
        />
      )}
    </div>
  )
}
