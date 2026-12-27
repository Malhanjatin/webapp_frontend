/** Creating a client. */
import '../styles/create-client.css'
import { type PlanId, PLANS } from '@/features/plans'
import { Dialog } from '@/shared/components/Dialog'
import { Field } from '@/shared/components/Field'
import { MailIcon, UsersIcon } from '@/shared/components/Icons'
import { SubmitRow } from '@/shared/components/SubmitRow'
import { useForm } from '@/shared/hooks/useForm'
import { money } from '@/shared/utils/money'
import { emailError } from '@/shared/utils/validation'
import type { Client, NewClient } from '../api'

interface CreateClientFormProps {
  existing: Client[]
  onCreate: (client: NewClient) => void
}

/**
 * Window with the form for a new client.
 *
 * @param props.onClose - Called once the window has closed.
 */
export function CreateClientDialog({ onClose, ...props }: CreateClientFormProps & { onClose: () => void }) {
  return (
    <Dialog title="Create a client" onClose={onClose}>
      {(close) => <CreateClientForm {...props} close={close} />}
    </Dialog>
  )
}

/** The form. Refuses an email that is already in the list, then creates the client and closes. */
function CreateClientForm({ existing, onCreate, close }: CreateClientFormProps & { close: () => void }) {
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
      close()
    },
  })

  return (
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
  )
}
