/** Made-up clients that fill the dashboard. */
import type { Client } from './types'

/** SAMPLE DATA until the backend has clients. See "Replace sample data" in the README. */
export const CLIENTS: Client[] = [
  { id: 'c1', name: 'Northwind Studio', email: 'billing@northwind.example', plan: 'growth', status: 'active', billedOn: 'Dec 24', method: 'Visa •••• 4242' },
  { id: 'c2', name: 'Lumen Labs', email: 'finance@lumen.example', plan: 'scale', status: 'active', billedOn: 'Dec 23', method: 'Mastercard •••• 8210' },
  { id: 'c3', name: 'Papertrail', email: 'ops@papertrail.example', plan: 'growth', status: 'past_due', billedOn: 'Dec 22', method: 'Visa •••• 0341' },
  { id: 'c4', name: 'Harbor & Co', email: 'hello@harbor.example', plan: 'starter', status: 'active', billedOn: 'Dec 19', method: 'Amex •••• 1007' },
  { id: 'c5', name: 'Brightloop', email: 'accounts@brightloop.example', plan: 'scale', status: 'active', billedOn: 'Dec 15', method: 'Bank transfer' },
  { id: 'c6', name: 'Meridian Health', email: 'ap@meridian.example', plan: 'growth', status: 'active', billedOn: 'Dec 11', method: 'Visa •••• 5529' },
  { id: 'c7', name: 'Fieldnote', email: 'team@fieldnote.example', plan: 'starter', status: 'active', billedOn: 'Dec 8', method: 'Mastercard •••• 3316' },
  { id: 'c8', name: 'Kitewise', email: 'hi@kitewise.example', plan: 'starter', status: 'trial', billedOn: 'Jan 6', method: 'No card yet' },
]
