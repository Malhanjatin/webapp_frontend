/** Made-up endpoints and deliveries. */
import type { Delivery, Endpoint } from './types'

/** SAMPLE DATA until the backend has webhooks. See "Replace sample data" in the README. */
export const ENDPOINTS: Endpoint[] = [
  { id: 'w1', url: 'api.northwind.example/hooks', events: 'All events', success: 99.9, healthy: true },
  { id: 'w2', url: 'hooks.lumen.example/payopps', events: 'invoice.*', success: 99.6, healthy: true },
  { id: 'w3', url: 'papertrail.example/webhook', events: 'payment.*', success: 71.4, healthy: false },
]

export const DELIVERIES: Delivery[] = [
  { id: 'd1', event: 'subscription.renewed', target: 'Northwind Studio', code: 200, time: '2 min ago' },
  { id: 'd2', event: 'payment.failed', target: 'Papertrail', code: 500, time: '9 min ago' },
  { id: 'd3', event: 'invoice.paid', target: 'Lumen Labs', code: 200, time: '26 min ago' },
  { id: 'd4', event: 'client.created', target: 'Northwind Studio', code: 200, time: '1 hr ago' },
]
