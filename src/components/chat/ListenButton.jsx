import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Square, Volume2 } from 'lucide-react'
import useVoice from '../../hooks/useVoice'
import { speak, stopSpeaking } from '../../lib/speech'
import { speechText } from '../../lib/chat'
import { cn } from '../../lib/cn'

// 🔊 Reads a message aloud with the phone's own voice, for farmers who read slowly or not at all.
// lang = the language of the text. Hidden when the phone has no voice for it.
export default function ListenButton({ text, lang, className }) {
  const { t } = useTranslation()
  const voice = useVoice(lang)
  const [speaking, setSpeaking] = useState(false)
  const speakingRef = useRef(false)
  speakingRef.current = speaking
  useEffect(() => () => { if (speakingRef.current) stopSpeaking() }, [])

  if (!voice || !text) return null
  const toggle = () => {
    if (speaking) { stopSpeaking(); setSpeaking(false); return }
    if (speak(speechText(text, lang), voice, { onEnd: () => setSpeaking(false) })) setSpeaking(true)
  }
  return (
    <button
      type="button" onClick={toggle} aria-pressed={speaking} aria-label={t(speaking ? 'chat.stopListen' : 'chat.listen')}
      className={cn(
        'flex h-11 w-11 shrink-0 items-center justify-center rounded-full shadow-sm ring-1 ring-slate-200',
        speaking ? 'bg-brand-700 text-white' : 'bg-white text-brand-700 hover:bg-brand-50',
        className,
      )}
    >
      {speaking ? <Square className="h-4 w-4" aria-hidden /> : <Volume2 className="h-5 w-5" aria-hidden />}
    </button>
  )
}
