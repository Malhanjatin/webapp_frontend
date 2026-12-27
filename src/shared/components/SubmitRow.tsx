/** Bottom of every form. */

interface SubmitRowProps {
  children: string
  submitting: boolean
  /** Seconds until another attempt is allowed. */
  retryIn: number
  error?: string
}

/**
 * Form error message and submit button, with loading and "Try again in 12s" states. Spread
 * form.submitProps into it.
 *
 * @param props.children - Text of the button.
 */
export function SubmitRow({ children, submitting, retryIn, error }: SubmitRowProps) {
  return (
    <div className="submit-row">
      {error && (
        <p className="form-error" role="alert" data-invalid>
          {error}
        </p>
      )}
      {/* aria-disabled, not disabled: a disabled button would drop keyboard focus. */}
      <button
        type="submit"
        className="button"
        data-glow
        aria-disabled={submitting || retryIn > 0 ? true : undefined}
      >
        {submitting && <span className="spinner" aria-hidden="true" />}
        {submitting ? 'Please wait…' : retryIn > 0 ? `Try again in ${retryIn}s` : children}
      </button>
    </div>
  )
}
