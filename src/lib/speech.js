// Read-aloud with the browser's own speech engine (no external service). Many farmers read slowly or not at all,
// so incoming messages get a 🔊 button. The button is hidden when the phone has no voice for that language.
export const canSpeak = () =>
  typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function'

const PREFERRED = { bn: ['bn-bd', 'bn-in'], en: ['en-in', 'en-gb', 'en-us'] }
const norm = (code = '') => code.replace('_', '-').toLowerCase()

export function findVoice(lang) {
  if (!canSpeak()) return null
  const voices = window.speechSynthesis.getVoices()
  for (const code of PREFERRED[lang] ?? []) {
    const v = voices.find((x) => norm(x.lang) === code)
    if (v) return v
  }
  return voices.find((x) => norm(x.lang).startsWith(lang)) ?? null
}

// Typed messages are read in the script they are written in, whatever the app language is.
export const scriptOf = (text) => (/[\u0980-\u09ff]/.test(text) ? 'bn' : 'en')

export function speak(text, voice, { onEnd } = {}) {
  if (!canSpeak() || !voice) return false
  const synth = window.speechSynthesis
  synth.cancel()
  const u = new window.SpeechSynthesisUtterance(text)
  u.voice = voice
  u.lang = voice.lang
  u.rate = 0.9
  u.onend = () => onEnd?.()
  u.onerror = () => onEnd?.()
  synth.speak(u)
  return true
}

export const stopSpeaking = () => { if (canSpeak()) window.speechSynthesis.cancel() }
