/** What a plan is. */

export type PlanId = 'starter' | 'growth' | 'scale'

export interface Plan {
  id: PlanId
  name: string
  /** Dollars per month. */
  price: number
}
