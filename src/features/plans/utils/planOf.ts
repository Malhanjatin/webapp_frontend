import { type PlanId, PLANS } from '../api'

export const planOf = (id: PlanId) => PLANS.find((plan) => plan.id === id)!
