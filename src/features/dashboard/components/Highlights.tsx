/** Closing numbers of the dashboard. */
import '../styles/highlights.css'
import type { Client } from '@/features/clients'
import { revenueByMonth } from '@/features/revenue'
import { deliveryRate } from '@/features/webhooks'
import { CountUp } from '@/shared/components/CountUp'
import { money } from '@/shared/utils/money'
import { total } from '@/shared/utils/total'

/** The row of large serif numbers under the cards, calculated from the clients. */
export function Highlights({ clients }: { clients: Client[] }) {
  const months = revenueByMonth(2026, clients).map(total)
  const items = [
    { label: 'Billed in 2026', value: total(months), format: money },
    { label: 'Yearly run rate', value: months[11]! * 12, format: money },
    { label: 'Clients', value: clients.length, format: (n: number) => n.toFixed(0) },
    {
      label: 'Webhooks delivered',
      value: deliveryRate(),
      format: (n: number) => `${n.toFixed(1)}%`,
    },
  ]
  return (
    <dl className="highlights">
      {items.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>
            <CountUp value={item.value} format={item.format} />
          </dd>
        </div>
      ))}
    </dl>
  )
}
