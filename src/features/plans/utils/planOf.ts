/** Looks up the plan of a client. */
import { type PlanId, PLANS } from '../api'

/** Finds a plan by its id. PlanId allows only plans that exist, so there is always one. */
export const planOf = (id: PlanId) => PLANS.find((plan) => plan.id === id)!
