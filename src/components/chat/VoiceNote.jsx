import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pause, Play } from 'lucide-react'
import { fmtDuration } from '../../lib/format'
import { cn } from '../../lib/cn'

// Voice note player: one big play button, a progress bar and the length.
export default function VoiceNote({ src, duration, mine }) {
  const { t, i18n } = useTranslation()
  const ref = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [pos, setPos] = useState(0)
  if (!src) return <p className="text-sm italic text-slate-500"><span aria-hidden>🎤 </span>{t('chat.voice.missing')}</p>

  const toggle = () => {
    const audio = ref.current
    if (!audio) return
    if (audio.paused) audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
    else audio.pause()
  }
  const pct = duration ? Math.min(100, (pos / duration) * 100) : 0
  return (
    <div className="flex w-56 max-w-full items-center gap-3">
      <button
        type="button" onClick={toggle} aria-label={t(playing ? 'chat.voice.pause' : 'chat.voice.play')}
        className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white shadow-sm', mine ? 'bg-brand-700' : 'bg-accent-500')}
      >
        {playing ? <Pause className="h-5 w-5" aria-hidden /> : <Play className="h-5 w-5" aria-hidden />}
      </button>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-300/70" aria-hidden>
        <div className="h-full rounded-full bg-slate-600" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs tabular-nums text-slate-600">{fmtDuration(playing || pos ? pos : duration, i18n.language)}</span>
      <audio
        ref={ref} src={src} preload="metadata"
        onTimeUpdate={(e) => setPos(e.currentTarget.currentTime)}
        onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); setPos(0) }}
      />
    </div>
  )
}
