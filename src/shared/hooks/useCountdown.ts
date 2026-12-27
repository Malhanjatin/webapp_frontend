/** Waiting times, for resending codes and rate limits. */
import { useCallback, useEffect, useState } from 'react'

/**
 * Counts whole seconds down to 0. Based on the clock, so background tabs stay correct.
 *
 * @param initialSeconds - Where to start. 0 waits for start().
 * @returns The seconds left, and start(seconds) to begin again.
 */
export function useCountdown(initialSeconds = 0) {
  const [now, setNow] = useState(() => Date.now())
  const [deadline, setDeadline] = useState(now + initialSeconds * 1000)
  const left = Math.max(0, Math.ceil((deadline - now) / 1000))
  const running = left > 0

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [running])

  const start = useCallback((seconds: number) => {
    const time = Date.now()
    setNow(time)
    setDeadline(time + seconds * 1000)
  }, [])

  return { left, start }
}
