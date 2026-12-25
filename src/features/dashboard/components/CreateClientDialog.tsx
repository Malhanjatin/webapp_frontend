import { useEffect, useRef } from 'react'
import { Field } from '@/shared/components/Field'
import { CloseIcon, MailIcon, UsersIcon } from '@/shared/components/Icons'
import { SubmitRow } from '@/shared/components/SubmitRow'
import { useForm } from '@/shared/lib/useForm'
import { emailError } from '@/shared/lib/validation'
import { type Client, money, type PlanId, PLANS } from '../data'

interface CreateClientDialogProps {
  existing: Client[]
  onCreate: (client: Pick<Client, 'name' | 'email' | 'plan'>) => void
  onClose: () => void
}

export function CreateClientDialog({ existing, onCreate, onClose }: CreateClientDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
  }, [])

  const form = useForm({
    initial: { name: '', email: '', plan: 'growth' },
    validate: ({ name, email }) => ({
      name: name.trim() ? undefined : 'Enter the client’s name.',
      email:
        emailError(email) ??
        (existing.some((client) => client.email === email.trim().toLowerCase())
          ? 'You already have a client with this email.'
          : undefined),
    }),
    // Nothing to call yet. Swap this for the real request when the backend is ready.
    action: async ({ name, email, plan }) => ({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      plan: plan as PlanId,
    }),
    onSuccess: (client) => {
      onCreate(client)
      dialog.current?.close()
    },
  })

  return (
    <dialog
      ref={dialog}
      className="dialog"
      aria-labelledby="create-client-title"
      onClose={onClose}
      onClick={(event) => {
        // The dialog's own box is covered by its content, so this is a click on the backdrop.
        if (event.target === dialog.current) dialog.current.close()
      }}
    >
      <div className="dialog-body">
        <header className="card-head">
          <h2 id="create-client-title">Create a client</h2>
          <button
            type="button"
            className="icon-button"
            onClick={() => dialog.current?.close()}
            aria-label="Close"
          >
            <CloseIcon />
          </button>
        </header>
        <form {...form.formProps}>
          <Field
            {...form.field('name')}
            label="Client name"
            icon={<UsersIcon />}
            autoComplete="off"
            placeholder="Acme Inc."
          />
          <Field
            {...form.field('email')}
            label="Billing email"
            type="email"
            icon={<MailIcon />}
            autoComplete="off"
            placeholder="billing@acme.com"
          />
          <fieldset className="plans">
            <legend>Plan</legend>
            {PLANS.map((plan) => (
              <label key={plan.id}>
                <input
                  type="radio"
                  name="plan"
                  value={plan.id}
                  checked={form.values.plan === plan.id}
                  onChange={() => form.setValue('plan', plan.id)}
                />
                <strong>{plan.name}</strong>
                {money(plan.price)}/mo
              </label>
            ))}
          </fieldset>
          <SubmitRow {...form.submitProps}>Create client</SubmitRow>
        </form>
      </div>
    </dialog>
  )
}
