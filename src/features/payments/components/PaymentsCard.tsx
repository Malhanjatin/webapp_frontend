/** Which clients have paid this month. */
import '../styles/payments.css'
import { useState } from 'react'
import type { Client } from '@/features/clients'
import { planOf } from '@/features/plans'
import { Card } from '@/shared/components/Card'
import { AlertIcon, CardIcon, CheckIcon } from '@/shared/components/Icons'
import { money } from '@/shared/utils/money'
import { total } from '@/shared/utils/total'

type Filter = 'all' | 'paid' | 'failed'

/**
 * This month's charges, one per paying client, with a paid/failed filter.
 *
 * @param props.clients - All clients. Trials aren't charged, so they are left out.
 * @param props.search - Whether a client fits the search. It filters the list, not the totals.
 */
export function PaymentsCard({ clients, search }: { clients: Client[]; search: (client: Client) => boolean }) {
  const [filter, setFilter] = useState<Filter>('all')
  const charged = clients.filter((client) => client.status !== 'trial')
  const price = (client: Client) => planOf(client.plan).price
  const expected = total(charged.map(price))
  const collected = total(charged.filter((client) => client.status === 'active').map(price))
  const share = Math.round((collected / expected) * 100)
  const shown = charged
    .filter(search)
    .filter((client) => filter === 'all' || (filter === 'paid') === (client.status === 'active'))

  return (
    <Card
      id="payments"
      title="Payments"
      icon={<CardIcon />}
      actions={
        <select
          className="select"
          aria-label="Filter payments"
          value={filter}
          onChange={(event) => setFilter(event.target.value as Filter)}
        >
          <option value="all">All</option>
          <option value="paid">Paid</option>
          <option value="failed">Failed</option>
        </select>
      }
    >
      <div className="progress" aria-hidden="true">
        <span style={{ width: `${share}%` }} />
      </div>
      <p className="progress-text">
        <span>
          <strong>{share}%</strong> collected this month
        </span>
        <span>
          <strong>{money(collected)}</strong> of {money(expected)}
        </span>
      </p>
      <ul className="list payments-list" tabIndex={0} aria-label="Payments this month">
        {shown.map((client) => {
          const paid = client.status === 'active'
          return (
            <li key={client.id}>
              <span className={paid ? 'list-icon good' : 'list-icon bad'}>
                {paid ? <CheckIcon /> : <AlertIcon />}
              </span>
              <span className="list-text">
                <strong>{client.name}</strong>
                <span>
                  {paid ? 'Paid' : 'Failed'} · {client.method}
                </span>
              </span>
              <span className="list-end">
                <strong className={paid ? 'amount-in' : 'amount-failed'}>
                  {paid && '+'}
                  {money(price(client))}
                </strong>
                <span>{client.billedOn}</span>
              </span>
            </li>
          )
        })}
      </ul>
      {shown.length === 0 && <p className="empty">No payments match.</p>}
    </Card>
  )
}
