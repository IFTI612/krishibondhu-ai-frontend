import { useEffect, useRef, useState } from 'react'
import { updateTracking } from '../api/orders'

// Simulates the delivery vehicle driving while an order is "shipped".
// Progress is saved through the api so it survives leaving the page; onArrive fires once at 100%.
export default function useTrip(order, onArrive) {
  const [progress, setProgress] = useState(order.progress ?? 0)
  const active = order.status === 'shipped'
  const arrived = useRef(false)
  const arriveRef = useRef(onArrive)
  arriveRef.current = onArrive

  useEffect(() => {
    if (!active) return undefined
    const id = setInterval(() => setProgress((p) => Math.min(1, p + 0.08)), 800)
    return () => clearInterval(id)
  }, [active])

  useEffect(() => {
    if (!active) return
    updateTracking(order.id, progress)
    if (progress >= 1 && !arrived.current) {
      arrived.current = true
      arriveRef.current?.()
    }
  }, [progress, active, order.id])

  return { progress: order.status === 'shipped' ? progress : order.progress ?? 0 }
}
