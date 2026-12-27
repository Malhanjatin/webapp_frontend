/** Form behaviour, in one place so every form acts the same. */
import { type FormEvent, useContext, useEffect, useRef, useState } from 'react'
import { toApiError } from '@/shared/api'
import { GlowContext } from '@/shared/components/Glow'
import { shake } from '@/shared/utils/motion'
import { useCountdown } from './useCountdown'

type Errors<V> = Partial<Record<keyof V, string>>

interface Options<V, R> {
  initial: V
  validate: (values: V) => Errors<V>
  action: (values: V) => Promise<R>
  /** Not called if the user left the page while the request was running. */
  onSuccess: (result: R, values: V) => void
  /** Field to empty when the server refuses the input, such as a wrong code. */
  clearOnRefusal?: keyof V
  /**
   * Password fields. Emptied whenever a submit fails; on success the page and its values are gone.
   * Attack: at an unlocked screen, "show password" would reveal what was typed earlier.
   */
  secrets?: (keyof V)[]
}

/**
 * Runs a form: validation, submitting, server errors, focus on the first invalid field, and the glow's
 * colour. The README shows an example.
 *
 * @param options - Start values, checks, the request, and what to do on success.
 * @returns Values, submit and setValue, plus props to spread into the form, its fields and SubmitRow.
 */
export function useForm<V extends Record<string, string>, R>(options: Options<V, R>) {
  const [values, setValues] = useState(options.initial)
  const [errors, setErrors] = useState<Errors<V>>({})
  const [formError, setFormError] = useState<string>()
  const [submitting, setSubmitting] = useState(false)
  const [failures, setFailures] = useState(0)
  const cooldown = useCountdown()
  const formRef = useRef<HTMLFormElement>(null)
  const busy = useRef(false)
  const mounted = useRef(false)
  const setGlow = useContext(GlowContext)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const failed = Boolean(formError) || Object.values(errors).some(Boolean)
  useEffect(() => {
    setGlow(submitting ? 'submitting' : failed ? 'error' : 'idle')
    return () => setGlow('idle')
  }, [setGlow, submitting, failed])

  // Runs after the errors have rendered, so aria-invalid is up to date.
  useEffect(() => {
    if (failures === 0) return
    const form = formRef.current
    form?.querySelectorAll('[data-invalid]').forEach(shake)
    form?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [failures])

  /** Shows errors, and moves to the first one after they have rendered. */
  function fail(nextErrors: Errors<V>, message?: string) {
    setErrors(nextErrors)
    setFormError(message)
    setFailures((count) => count + 1)
  }

  /**
   * Checks the values and runs the action. Ignored while one is running or while waiting after a rate
   * limit.
   *
   * @param override - Values newer than the state, such as a code that was just completed.
   */
  async function submit(override?: Partial<V>) {
    if (busy.current || cooldown.left > 0) return
    const input = { ...values, ...override }

    const invalid = options.validate(input)
    if (Object.values(invalid).some(Boolean)) return fail(invalid)

    busy.current = true
    setErrors({})
    setFormError(undefined)
    setSubmitting(true)
    try {
      const result = await options.action(input)
      // Stay busy: the page is about to be replaced.
      if (mounted.current) options.onSuccess(result, input)
    } catch (cause) {
      busy.current = false
      if (!mounted.current) return
      const error = toApiError(cause)
      setSubmitting(false)

      const known: Errors<V> = {}
      const other: string[] = []
      for (const [field, message] of Object.entries(error.fieldErrors)) {
        if (field in input) known[field as keyof V] = message
        else other.push(message)
      }
      const hasKnown = Object.keys(known).length > 0
      fail(known, other.join(' ') || (hasKnown ? undefined : error.message))

      if (error.retryAfter > 0) cooldown.start(error.retryAfter)
      const { clearOnRefusal, secrets = [] } = options
      const emptied = clearOnRefusal && error.isRefusal ? [...secrets, clearOnRefusal] : secrets
      setValues((now) => ({ ...now, ...Object.fromEntries(emptied.map((name) => [name, ''])) }))
    }
  }

  /** Changes one value and clears its error. */
  function setValue(name: keyof V, value: string) {
    setValues((now) => ({ ...now, [name]: value }))
    setErrors((now) => ({ ...now, [name]: undefined }))
    setFormError(undefined)
  }

  return {
    values,
    submitting,
    submit,
    setValue,
    formProps: {
      ref: formRef,
      noValidate: true,
      onSubmit: (event: FormEvent) => {
        event.preventDefault()
        void submit()
      },
    },
    /** Props for Field, PasswordField and OtpInput. */
    field: <K extends keyof V & string>(name: K) => ({
      name,
      value: values[name] as string,
      error: errors[name],
      readOnly: submitting,
      onValueChange: (value: string) => setValue(name, value),
    }),
    /** Props for SubmitRow. */
    submitProps: { error: formError, submitting, retryIn: cooldown.left },
  }
}
