/** The one calculation behind every revenue number, so they always agree. */
import type { Client } from '@/features/clients'
import { PLANS } from '@/features/plans'
import { HISTORY, type Year } from '../api'

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const

/**
 * Calculates monthly revenue per plan.
 *
 * @param year - The year to show.
 * @param clients - Used for December 2026, so that a new client changes the numbers.
 * @returns For each month, one amount per plan, cheapest plan first.
 */
export function revenueByMonth(year: Year, clients: Client[]): number[][] {
  const months = HISTORY[year].map((counts) => PLANS.map((plan, i) => plan.price * counts[i]!))
  if (year === 2026) {
    const paying = clients.filter((client) => client.status !== 'trial')
    months.push(PLANS.map((plan) => plan.price * paying.filter((client) => client.plan === plan.id).length))
  }
  return months
}
