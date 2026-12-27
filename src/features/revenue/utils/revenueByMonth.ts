import type { Client } from '@/features/clients'
import { PLANS } from '@/features/plans'
import { HISTORY, type Year } from '../api'

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const

/** Monthly revenue per plan, cheapest plan first, for each month of a year. */
export function revenueByMonth(year: Year, clients: Client[]): number[][] {
  const months = HISTORY[year].map((counts) => PLANS.map((plan, i) => plan.price * counts[i]!))
  if (year === 2026) {
    const paying = clients.filter((client) => client.status !== 'trial')
    months.push(PLANS.map((plan) => plan.price * paying.filter((client) => client.plan === plan.id).length))
  }
  return months
}
