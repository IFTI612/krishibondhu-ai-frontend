import { cn } from '../lib/cn'

export default function Card({ as: Tag = 'div', padding = 'p-5', hover = false, className, children, ...props }) {
  const hasBackgroundOverride = /(?:^|\s)(?:!?(?:[\w-]+:)*)!?bg-[^\s]+/.test(className || '')

  return (
    <Tag
      className={cn(
        'rounded-xl border border-slate-200/80 shadow-sm',
        !hasBackgroundOverride && 'bg-white',
        padding,
        hover && 'transition hover:-translate-y-0.5 hover:shadow-md',
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  )
}
