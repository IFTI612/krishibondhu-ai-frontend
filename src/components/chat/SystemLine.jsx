import { useTranslation } from 'react-i18next'
import { SYSTEM_EMOJI, messageText } from '../../lib/chat'
import { fmtTime } from '../../lib/format'

// Order updates (placed, paid, shipped, delivered, disputes) shown in the chat as a centred note.
export default function SystemLine({ m }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  return (
    <div className="flex justify-center">
      <div className="max-w-[90%] rounded-xl bg-[#fff5c4] px-3 py-2 text-center text-sm text-slate-800 shadow-sm">
        <p><span aria-hidden className="me-1">{SYSTEM_EMOJI[m.event]}</span>{messageText(m, t, lang)}</p>
        <p className="mt-0.5 text-[11px] text-slate-500">{fmtTime(m.createdAt, lang)}</p>
      </div>
    </div>
  )
}
