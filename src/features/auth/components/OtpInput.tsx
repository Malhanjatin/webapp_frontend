/** Input for 6-digit codes. Browsers have no such control. */
import '../styles/otp.css'
import { type ClipboardEvent, type KeyboardEvent, useId, useRef } from 'react'

const LENGTH = 6
/** Removes everything except digits. */
const onlyDigits = (text: string) => text.replace(/\D/g, '')

interface OtpInputProps {
  label: string
  name: string
  /** Up to 6 characters; a space marks an empty box before a filled one. */
  value: string
  onValueChange: (value: string) => void
  onComplete: (code: string) => void
  error?: string
  readOnly?: boolean
}

/**
 * Six boxes for a code. Handles paste, arrow keys and SMS autofill, and calls onComplete when all six
 * are filled.
 */
export function OtpInput({ label, name, value, onValueChange, onComplete, error, readOnly }: OtpInputProps) {
  const id = useId()
  const boxes = useRef<(HTMLInputElement | null)[]>([])
  const digits = Array.from({ length: LENGTH }, (_, i) => value[i]?.trim() ?? '')

  /** Moves to a box, staying within the six. */
  const focus = (index: number) => {
    const box = boxes.current[Math.min(Math.max(index, 0), LENGTH - 1)]
    box?.focus()
    box?.select()
  }

  /** Reports the new digits, and the code once it is complete. */
  const commit = (next: string[]) => {
    const code = next.map((digit) => digit || ' ').join('').trimEnd()
    onValueChange(code)
    if (/^\d{6}$/.test(code)) onComplete(code)
  }

  /** Writes digits from `index` on. A complete code always starts at the first box. */
  const write = (index: number, text: string) => {
    if (!text || readOnly) return
    const start = text.length >= LENGTH ? 0 : index
    const next = [...digits]
    const added = text.slice(0, LENGTH - start).split('')
    added.forEach((digit, i) => {
      next[start + i] = digit
    })
    focus(start + added.length)
    commit(next)
  }

  const clear = (index: number) => commit(digits.map((digit, i) => (i === index ? '' : digit)))

  /** Typing or autofill in one box. */
  function handleChange(index: number, raw: string) {
    const text = onlyDigits(raw)
    const current = digits[index] ?? ''
    if (!raw) clear(index)
    // Typing next to an existing digit replaces it. SMS autofill arrives here too, as a whole code.
    else if (text.length === 2 && current) write(index, text.replace(current, ''))
    else write(index, text)
  }

  /** Arrow keys, Home, End and Backspace. */
  function handleKeyDown(index: number, event: KeyboardEvent) {
    const move = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: LENGTH - 1 }[event.key]
    if (move !== undefined) {
      event.preventDefault()
      focus(move)
    } else if (event.key === 'Backspace' && !readOnly) {
      event.preventDefault()
      if (digits[index]) clear(index)
      else if (index > 0) {
        clear(index - 1)
        focus(index - 1)
      }
    }
  }

  function handlePaste(index: number, event: ClipboardEvent) {
    event.preventDefault()
    write(index, onlyDigits(event.clipboardData.getData('text')))
  }

  return (
    <div className="field" role="group" aria-labelledby={`${id}-label`} data-invalid={error ? '' : undefined}>
      <span className="label" id={`${id}-label`}>
        {label}
      </span>
      <div className="otp">
        {digits.map((digit, i) => (
          <input
            key={i}
            ref={(box) => {
              boxes.current[i] = box
            }}
            name={`${name}-${i + 1}`}
            data-glow
            data-filled={digit ? '' : undefined}
            data-initial-focus={i === 0 ? 'always' : undefined}
            type="text"
            inputMode="numeric"
            // No maxLength: SMS autofill puts the whole code into the first box.
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            aria-label={`Digit ${i + 1} of ${LENGTH}`}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            value={digit}
            readOnly={readOnly}
            onChange={(event) => handleChange(i, event.target.value)}
            onKeyDown={(event) => handleKeyDown(i, event)}
            onPaste={(event) => handlePaste(i, event)}
            onFocus={(event) => event.target.select()}
          />
        ))}
      </div>
      {error && (
        <p className="field-error" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
