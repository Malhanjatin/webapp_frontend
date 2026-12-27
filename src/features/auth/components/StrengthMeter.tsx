/** Shows how strong a new password is while it is being typed. */
import '../styles/strength.css'
import { MIN_PASSWORD_LENGTH, passwordStrength } from '../utils/validation'

const LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong'] as const

/**
 * Bars and text for how strong a password is. Only a guide: the backend enforces the rules.
 *
 * @param props.password - What has been typed. It isn't stored.
 */
export function StrengthMeter({ password }: { password: string }) {
  const strength = passwordStrength(password)
  return (
    <div className="strength" data-strength={strength}>
      <div className="strength-bars" aria-hidden="true">
        {[1, 2, 3, 4].map((step) => (
          <span key={step} data-on={step <= strength ? '' : undefined} />
        ))}
      </div>
      <p aria-live="polite">
        {strength ? `Password strength: ${LABELS[strength]}` : `At least ${MIN_PASSWORD_LENGTH} characters`}
      </p>
    </div>
  )
}
