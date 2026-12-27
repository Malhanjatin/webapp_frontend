/** What a client is. */
import type { PlanId } from '@/features/plans'

export type ClientStatus = 'active' | 'past_due' | 'trial'

export interface Client {
  id: string
  name: string
  email: string
  plan: PlanId
  status: ClientStatus
  /** Date of this month's charge, or of the end of a trial. */
  billedOn: string
  method: string
}

/** What the user fills in to create a client. */
export type NewClient = Pick<Client, 'name' | 'email' | 'plan'>
