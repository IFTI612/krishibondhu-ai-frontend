import { useTranslation } from 'react-i18next'
import { SendHorizontal, Trash2 } from 'lucide-react'
import { MAX_VOICE_SEC } from '../../hooks/useRecorder'
import { fmtDuration, fmtNum } from '../../lib/format'

// Shown while a voice note is recording: bin to throw it away, timer, big send button.
export default function RecordingBar({ recorder }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const asking = recorder.state === 'asking'
  return (
    <div className="flex items-center gap-2">
      <button type="button" onClick={recorder.cancel} aria-label={t('chat.voice.cancel')} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-red-600 shadow-sm hover:bg-red-50">
        <Trash2 className="h-5 w-5" aria-hidden />
      </button>
      <div role="status" className="flex min-h-12 min-w-0 flex-1 items-center gap-2 rounded-full bg-white px-4 py-1 shadow-sm">
        <span className="h-3 w-3 shrink-0 animate-pulse rounded-full bg-red-600" aria-hidden />
        <span className="shrink-0 font-semibold tabular-nums text-slate-900">{fmtDuration(recorder.seconds, lang)}</span>
        <span className="min-w-0 text-sm leading-tight text-slate-500">{asking ? t('chat.voice.asking') : t('chat.voice.recording', { max: fmtNum(MAX_VOICE_SEC, lang) })}</span>
      </div>
      <button type="button" onClick={recorder.stop} disabled={asking} aria-label={t('chat.voice.send')} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white shadow-sm hover:bg-brand-800 disabled:opacity-50">
        <SendHorizontal className="h-5 w-5" aria-hidden />
      </button>
    </div>
  )
}
