import { useEffect, useState } from 'react'
import { canSpeak, findVoice } from '../lib/speech'

// The phone's voice for a language, or null. Voices load late on some browsers, so listen for the change.
export default function useVoice(lang) {
  const [voice, setVoice] = useState(() => findVoice(lang))
  useEffect(() => {
    if (!canSpeak()) return undefined
    const update = () => setVoice(findVoice(lang))
    update()
    const synth = window.speechSynthesis
    synth.addEventListener?.('voiceschanged', update)
    return () => synth.removeEventListener?.('voiceschanged', update)
  }, [lang])
  return voice
}
