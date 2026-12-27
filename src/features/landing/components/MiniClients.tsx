/** Small client list for a website tile. */
import type { Client } from '@/features/clients'
import { planOf } from '@/features/plans'
import { Card } from '@/shared/components/Card'
import { UsersIcon } from '@/shared/components/Icons'
import { money } from '@/shared/utils/money'

/** Three clients, the middle one lifted out of the list. */
export function MiniClients({ clients }: { clients: Client[] }) {
  return (
    <Card title="Clients" icon={<UsersIcon />}>
      <ul className="mini-clients">
        {clients.slice(0, 3).map((client) => {
          const plan = planOf(client.plan)
          return (
            <li key={client.id}>
              <span className="mini-mark">{client.name.slice(0, 1)}</span>
              <span>
                <strong>{client.name}</strong>
                {plan.name} plan
              </span>
              <span>
                <strong>{money(plan.price)}</strong>
                <b data-failed={client.status === 'past_due' ? '' : undefined}>
                  {client.status === 'past_due' ? 'Past due' : 'Active'}
                </b>
              </span>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
