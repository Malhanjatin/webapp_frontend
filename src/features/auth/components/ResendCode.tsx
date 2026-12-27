/** Lets people ask for another code, but not too often. */
import { useRef, useState } from 'react'
import { toApiError } from '@/shared/api'
import { useCountdown } from '@/shared/hooks/useCountdown'

const COOLDOWN_S = 30

/**
 * Resend button with a wait. Starts on cooldown, because a code has just been sent when it appears.
 *
 * @param props.onResend - Sends the new code. Its error is shown under the button.
 */
export function ResendCode({ onResend }: { onResend: () => Promise<void> }) {
  const { left, start } = useCountdown(COOLDOWN_S)
  const [status, setStatus] = useState<{ text: string; failed: boolean }>()
  const busy = useRef(false)

  async function resend() {
    if (busy.current || left > 0) return
    busy.current = true
    setStatus(undefined)
    try {
      await onResend()
      setStatus({ text: 'A new code is on its way.', failed: false })
      start(COOLDOWN_S)
    } catch (cause) {
      const error = toApiError(cause)
      setStatus({ text: error.message, failed: true })
      start(error.retryAfter)
    } finally {
      busy.current = false
    }
  }

  return (
    <div className="resend">
      <p>
        Didn’t get a code?{' '}
        <button type="button" className="link" onClick={resend} aria-disabled={left > 0 ? true : undefined}>
          {left > 0 ? `Resend in ${left}s` : 'Resend code'}
        </button>
      </p>
      {status && (
        <p className={status.failed ? 'field-error' : 'note'} role={status.failed ? 'alert' : 'status'}>
          {status.text}
        </p>
      )}
    </div>
  )
}
