import { useTranslation } from 'react-i18next'
import { fmtNum } from '../lib/format'
import { cn } from '../lib/cn'

// Accessible tab bar. tabs: [{ id, label, count? }]. The page renders the matching panel.
export default function Tabs({ tabs, value, onChange, label }) {
  const { i18n } = useTranslation()
  return (
    <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          id={`tab-${tab.id}`}
          aria-selected={value === tab.id}
          aria-controls="tab-panel"
          onClick={() => onChange(tab.id)}
          className={cn('flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 text-sm font-semibold transition', value === tab.id ? 'bg-white text-brand-800 shadow-sm' : 'text-slate-600 hover:text-slate-900')}
        >
          {tab.label}
          {tab.count !== undefined && (
            <span className={cn('rounded-full px-2 py-0.5 text-xs', tab.highlight && tab.count > 0 ? 'bg-accent-500 text-white' : 'bg-slate-200 text-slate-700')}>{fmtNum(tab.count, i18n.language)}</span>
          )}
        </button>
      ))}
    </div>
  )
}
