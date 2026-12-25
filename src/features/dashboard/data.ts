/*
 * SAMPLE DATA. Everything on the dashboard is worked out from this file, so the
 * numbers always agree with each other. When the backend is ready, load the same
 * shapes through an api/ folder; see "Add a feature" in the README.
 */

/** Cheapest first. The chart stacks and shades plans in this order. */
export const PLANS = [
  { id: 'starter', name: 'Starter', price: 49 },
  { id: 'growth', name: 'Growth', price: 199 },
  { id: 'scale', name: 'Scale', price: 499 },
] as const

export type PlanId = (typeof PLANS)[number]['id']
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

export const INITIAL_CLIENTS: Client[] = [
  { id: 'c1', name: 'Northwind Studio', email: 'billing@northwind.example', plan: 'growth', status: 'active', billedOn: 'Dec 24', method: 'Visa •••• 4242' },
  { id: 'c2', name: 'Lumen Labs', email: 'finance@lumen.example', plan: 'scale', status: 'active', billedOn: 'Dec 23', method: 'Mastercard •••• 8210' },
  { id: 'c3', name: 'Papertrail', email: 'ops@papertrail.example', plan: 'growth', status: 'past_due', billedOn: 'Dec 22', method: 'Visa •••• 0341' },
  { id: 'c4', name: 'Harbor & Co', email: 'hello@harbor.example', plan: 'starter', status: 'active', billedOn: 'Dec 19', method: 'Amex •••• 1007' },
  { id: 'c5', name: 'Brightloop', email: 'accounts@brightloop.example', plan: 'scale', status: 'active', billedOn: 'Dec 15', method: 'Bank transfer' },
  { id: 'c6', name: 'Meridian Health', email: 'ap@meridian.example', plan: 'growth', status: 'active', billedOn: 'Dec 11', method: 'Visa •••• 5529' },
  { id: 'c7', name: 'Fieldnote', email: 'team@fieldnote.example', plan: 'starter', status: 'active', billedOn: 'Dec 8', method: 'Mastercard •••• 3316' },
  { id: 'c8', name: 'Kitewise', email: 'hi@kitewise.example', plan: 'starter', status: 'trial', billedOn: 'Jan 6', method: 'No card yet' },
]

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const
export const YEARS = [2026, 2025] as const
export type Year = (typeof YEARS)[number]

/** Paying clients per month as [starter, growth, scale]. December 2026 comes from the client list. */
export const HISTORY: Record<Year, (readonly [number, number, number])[]> = {
  2025: [[1, 0, 0], [2, 0, 0], [2, 1, 0], [3, 1, 0], [2, 1, 0], [3, 2, 0], [4, 2, 0], [3, 2, 0], [2, 3, 0], [3, 1, 1], [4, 1, 1], [3, 2, 1]],
  2026: [[4, 2, 1], [3, 1, 1], [5, 2, 1], [4, 3, 1], [3, 2, 1], [5, 4, 1], [4, 2, 1], [2, 3, 1], [3, 2, 2], [4, 3, 2], [2, 2, 2]],
}

export const BALANCE = { available: 3842.75, nextPayout: 'Jan 1' }

export const ENDPOINTS = [
  { id: 'w1', url: 'api.northwind.example/hooks', events: 'All events', success: 99.9, healthy: true },
  { id: 'w2', url: 'hooks.lumen.example/payopps', events: 'invoice.*', success: 99.6, healthy: true },
  { id: 'w3', url: 'papertrail.example/webhook', events: 'payment.*', success: 71.4, healthy: false },
]

export const DELIVERIES = [
  { id: 'd1', event: 'subscription.renewed', target: 'Northwind Studio', code: 200, time: '2 min ago' },
  { id: 'd2', event: 'payment.failed', target: 'Papertrail', code: 500, time: '9 min ago' },
  { id: 'd3', event: 'invoice.paid', target: 'Lumen Labs', code: 200, time: '26 min ago' },
  { id: 'd4', event: 'client.created', target: 'Northwind Studio', code: 200, time: '1 hr ago' },
]

export const planOf = (id: PlanId) => PLANS.find((plan) => plan.id === id)!

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
const cents = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
export const money = (amount: number) => dollars.format(amount)
export const moneyExact = (amount: number) => cents.format(amount)

export const total = (values: number[]) => values.reduce((total, value) => total + value, 0)

/** Monthly revenue per plan, cheapest plan first, for each month of a year. */
export function revenueByMonth(year: Year, clients: Client[]): number[][] {
  const months = HISTORY[year].map((counts) => PLANS.map((plan, i) => plan.price * counts[i]!))
  if (year === 2026) {
    const paying = clients.filter((client) => client.status !== 'trial')
    months.push(PLANS.map((plan) => plan.price * paying.filter((client) => client.plan === plan.id).length))
  }
  return months
}
