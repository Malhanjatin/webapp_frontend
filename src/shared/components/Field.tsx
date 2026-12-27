/** Text and password inputs for every form. */
import { type ReactNode, useId, useState } from 'react'
import { EyeIcon, LockIcon } from './Icons'

interface FieldProps {
  label: string
  icon: ReactNode
  name: string
  value: string
  onValueChange: (value: string) => void
  error?: string
  readOnly?: boolean
  type?: 'text' | 'email' | 'password'
  autoComplete: string
  placeholder?: string
  /** Focus this field when the page opens. */
  initialFocus?: boolean
  /** Button at the right edge of the input. */
  action?: ReactNode
  /** Extra content under the input, such as a strength meter. */
  children?: ReactNode
}

/** Label, icon, input and error message, linked for screen readers. Spread form.field(name) into it. */
export function Field(props: FieldProps) {
  const { label, icon, value, onValueChange, error, type = 'text', initialFocus, action, children, ...input } = props
  const id = useId()
  return (
    <div className="field" data-invalid={error ? '' : undefined}>
      <label htmlFor={id}>{label}</label>
      <div className="control" data-glow>
        {icon}
        <input
          {...input}
          id={id}
          type={type}
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          data-initial-focus={initialFocus ? '' : undefined}
          autoCapitalize={type === 'text' ? 'words' : 'none'}
          spellCheck={false}
        />
        {action}
      </div>
      {error && (
        <p className="field-error" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
      {children}
    </div>
  )
}

/** Field for a password, with a show/hide button. */
export function PasswordField(props: Omit<FieldProps, 'type' | 'icon' | 'action'>) {
  const [visible, setVisible] = useState(false)
  return (
    <Field
      {...props}
      icon={<LockIcon />}
      type={visible ? 'text' : 'password'}
      action={
        // Nothing to show or hide while the field is empty.
        props.value && (
        <button
          type="button"
          className="reveal"
          onClick={() => setVisible(!visible)}
          aria-label={`${visible ? 'Hide' : 'Show'} ${props.label.toLowerCase()}`}
        >
          <EyeIcon crossed={visible} />
        </button>
        )
      }
    />
  )
}
