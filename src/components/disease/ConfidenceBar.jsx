import { useEffect, useState } from 'react'
import { cn } from '../../lib/cn'

// Animated horizontal bar. Green >= 80, amber >= 60, red below.
export default function ConfidenceBar({ value, className, thin = false }) {
  const [w, setW] = useState(0)
  useEffect(() => {
    const id = requestAnimationFrame(() => setW(value))
    return () => cancelAnimationFrame(id)
  }, [value])
  const tone = value >= 80 ? 'bg-brand-600' : value >= 60 ? 'bg-accent-500' : 'bg-red-500'
  return (
    <div className={cn('overflow-hidden rounded-full bg-slate-100', thin ? 'h-1.5' : 'h-3', className)} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className={cn('h-full rounded-full transition-all duration-1000 ease-out', tone)} style={{ width: `${w}%` }} />
    </div>
  )
}
