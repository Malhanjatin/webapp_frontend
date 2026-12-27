/** Made-up plans and prices. */
import type { Plan } from './types'

/** SAMPLE DATA until the backend has plans. See "Replace sample data" in the README. */
/** Cheapest first. The chart stacks and shades plans in this order. */
export const PLANS: Plan[] = [
  { id: 'starter', name: 'Starter', price: 49 },
  { id: 'growth', name: 'Growth', price: 199 },
  { id: 'scale', name: 'Scale', price: 499 },
]
