import { useTranslation } from 'react-i18next'
import { QUICK, quickParams } from '../../lib/chat'
import { cn } from '../../lib/cn'

const SPECIAL = { '@offer': '💰', '@photo': '📷' }

// One-tap replies. Each chip shows the exact sentence that will be sent, with a picture so it can be recognised
// without reading. The likely answers to the last message come first.
export default function QuickReplies({ chips, onQuick, onOffer, onPhoto, disabled }) {
  const { t, i18n } = useTranslation()
  if (!chips.length) return null
  return (
    <div role="group" aria-label={t('chat.quickTitle')} className="-mx-3 overflow-x-auto px-3 pb-2 [scrollbar-width:thin]">
      <div className="flex w-max gap-2">
        {chips.map(({ key, params }) => {
          const special = key in SPECIAL
          const label = special ? t(`chat.chip.${key.slice(1)}`) : t(`chat.quick.${key}`, quickParams(params, i18n.language))
          const onClick = key === '@offer' ? onOffer : key === '@photo' ? onPhoto : () => onQuick(key, params)
          return (
            <button
              key={key} type="button" disabled={disabled} onClick={onClick}
              className={cn(
                'flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-sm font-semibold shadow-sm transition active:scale-95 disabled:opacity-50',
                special ? 'border-accent-300 bg-accent-50 text-accent-900' : 'border-brand-200 bg-white text-brand-900 hover:bg-brand-50',
              )}
            >
              <span aria-hidden className="text-lg">{SPECIAL[key] ?? QUICK[key]?.emoji}</span>
              {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
