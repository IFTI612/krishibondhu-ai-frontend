import { useEffect, useRef, useState } from 'react'
import { blobToDataUrl } from '../lib/image'

// Voice notes with the browser's own recorder (no external service). Tap to start, tap to send; 60 seconds at most.
// Low bitrate keeps a minute of speech small enough to store in the demo session.
export const MAX_VOICE_SEC = 60
const TYPES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4']

export const recorderSupported = () =>
  typeof window !== 'undefined' && typeof window.MediaRecorder === 'function' && Boolean(navigator.mediaDevices?.getUserMedia)

// onComplete({ dataUrl, duration }); onError('denied' | 'short' | 'error')
export default function useRecorder({ onComplete, onError }) {
  const [state, setState] = useState('idle') // idle | asking | recording
  const [seconds, setSeconds] = useState(0)
  const session = useRef(null)
  const mounted = useRef(true)
  const cb = useRef({ onComplete, onError })
  cb.current = { onComplete, onError }

  const finish = (s) => {
    clearInterval(s.timer)
    clearTimeout(s.limit)
    s.stream?.getTracks().forEach((track) => track.stop())
    if (session.current !== s) return
    session.current = null
    if (mounted.current) { setState('idle'); setSeconds(0) }
  }

  const stop = () => {
    const s = session.current
    if (s?.rec?.state === 'recording') s.rec.stop()
  }

  const cancel = () => {
    const s = session.current
    if (!s) return
    s.discard = true
    if (s.rec?.state === 'recording') s.rec.stop()
    else finish(s)
  }

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false; cancel() }
  }, [])

  const start = async () => {
    if (session.current || !recorderSupported()) return
    const s = { discard: false, chunks: [] }
    session.current = s
    setState('asking')
    try {
      s.stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (s.discard) { finish(s); return } // cancelled while the permission prompt was open
      const mimeType = TYPES.find((type) => window.MediaRecorder.isTypeSupported?.(type))
      s.rec = new window.MediaRecorder(s.stream, { ...(mimeType && { mimeType }), audioBitsPerSecond: 24000 })
      s.rec.ondataavailable = (e) => { if (e.data?.size) s.chunks.push(e.data) }
      s.rec.onstop = async () => {
        const duration = Math.min(MAX_VOICE_SEC, Math.round((Date.now() - s.started) / 1000))
        finish(s)
        if (s.discard) return
        if (duration < 1 || !s.chunks.length) { cb.current.onError?.('short'); return }
        try {
          const dataUrl = await blobToDataUrl(new Blob(s.chunks, { type: s.rec.mimeType || mimeType || 'audio/webm' }))
          cb.current.onComplete?.({ dataUrl, duration })
        } catch {
          cb.current.onError?.('error')
        }
      }
      s.started = Date.now()
      s.rec.start()
      s.timer = setInterval(() => mounted.current && setSeconds(Math.floor((Date.now() - s.started) / 1000)), 250)
      s.limit = setTimeout(stop, MAX_VOICE_SEC * 1000)
      setState('recording')
    } catch (e) {
      finish(s)
      if (!s.discard) cb.current.onError?.(['NotAllowedError', 'SecurityError'].includes(e?.name) ? 'denied' : 'error')
    }
  }

  return { supported: recorderSupported(), state, seconds, start, stop, cancel }
}
