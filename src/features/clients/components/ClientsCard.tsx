/** The dashboard's client list. */
import '../styles/clients.css'
import type { ReactNode } from 'react'
import { planOf } from '@/features/plans'
import { Card } from '@/shared/components/Card'
import { AlertIcon, CheckIcon, ClockIcon, PlusIcon, UsersIcon } from '@/shared/components/Icons'
import { money } from '@/shared/utils/money'
import type { Client, ClientStatus } from '../api'

const STATUS: Record<ClientStatus, { label: string; tone: string; icon: ReactNode }> = {
  active: { label: 'Active', tone: 'good', icon: <CheckIcon /> },
  past_due: { label: 'Past due', tone: 'bad', icon: <AlertIcon /> },
  trial: { label: 'Trial', tone: 'info', icon: <ClockIcon /> },
}

interface ClientsCardProps {
  clients: Client[]
  search: (client: Client) => boolean
  /** The client just created, highlighted in the list. */
  newestId?: string
  onCreateClient: () => void
}

/** Table of clients with plan, status and price, filtered by the search. */
export function ClientsCard({ clients, search, newestId, onCreateClient }: ClientsCardProps) {
  const shown = clients.filter(search)
  return (
    <Card
      id="clients"
      title="Clients"
      icon={<UsersIcon />}
      actions={
        <button type="button" className="pill-button small" onClick={onCreateClient}>
          <PlusIcon />
          Create client
        </button>
      }
    >
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Client</th>
              <th scope="col">Plan</th>
              <th scope="col">Status</th>
              <th scope="col" className="number">
                Per month
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map((client) => {
              const status = STATUS[client.status]
              const plan = planOf(client.plan)
              return (
                <tr key={client.id} data-new={client.id === newestId ? '' : undefined}>
                  <td>
                    <div className="client">
                      <span className="client-mark" aria-hidden="true">
                        {client.name.slice(0, 1).toUpperCase()}
                      </span>
                      <span className="list-text">
                        <strong>{client.name}</strong>
                        <span>{client.email}</span>
                      </span>
                    </div>
                  </td>
                  <td>{plan.name}</td>
                  <td>
                    <span className={`chip ${status.tone}`}>
                      {status.icon}
                      {status.label}
                    </span>
                  </td>
                  <td className="number">{money(plan.price)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {shown.length === 0 && <p className="empty">No clients match your search.</p>}
    </Card>
  )
}
