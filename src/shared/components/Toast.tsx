import { useEffect } from 'react'

const VISIBLE_MS = 4000

/** Short message at the bottom of the screen. Keep it rendered; an empty message hides it. */
export function Toast({ message, onDone }: { message: string; onDone: () => void }) {
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(onDone, VISIBLE_MS)
    return () => clearTimeout(timer)
    // onDone is left out: a new function on each render must not restart the timer.
  }, [message])

  return (
    <p className="toast" role="status">
      {message}
    </p>
  )
}
