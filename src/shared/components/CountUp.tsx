/** Animated number. */
import { useEffect, useRef, useState } from 'react'
import { reducedMotion } from '@/shared/utils/motion'

const DURATION_MS = 900

/**
 * Rolls from the previous number to the new one. Screen readers get only the final number.
 *
 * @param props.value - The number to show.
 * @param props.format - Turns it into text.
 */
export function CountUp({ value, format }: { value: number; format: (value: number) => string }) {
  const [shown, setShown] = useState(reducedMotion.matches ? value : 0)
  const current = useRef(shown)

  useEffect(() => {
    const from = current.current
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const t = reducedMotion.matches ? 1 : Math.min(1, Math.max(0, now - start) / DURATION_MS)
      current.current = from + (value - from) * (1 - (1 - t) ** 4)
      setShown(current.current)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value])

  return (
    <>
      <span aria-hidden="true">{format(shown)}</span>
      <span className="visually-hidden">{format(value)}</span>
    </>
  )
}
