import '../dashboard.css'
import { useContext, useEffect, useRef, useState } from 'react'
import { config } from '@/config'
import { useUser } from '@/features/auth'
import { SearchContext } from '@/shared/lib/search'
import { BalanceCard } from '../components/BalanceCard'
import { ClientsCard } from '../components/ClientsCard'
import { CreateClientDialog } from '../components/CreateClientDialog'
import { PaymentsCard } from '../components/PaymentsCard'
import { RevenueCard } from '../components/RevenueCard'
import { RevenueHistory } from '../components/RevenueHistory'
import { WebhooksCard } from '../components/WebhooksCard'
import { type Client, INITIAL_CLIENTS } from '../data'

/** Static for now: sample data from data.ts, kept in memory. A reload resets it. */
export function DashboardPage() {
  const user = useUser()
  const [clients, setClients] = useState(INITIAL_CLIENTS)
  const [creating, setCreating] = useState(false)
  const [newest, setNewest] = useState<Client>()
  const [toast, setToast] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    document.title = `Dashboard · ${config.brand}`
    heading.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 4000)
    return () => clearTimeout(timer)
  }, [toast])

  const query = useContext(SearchContext).trim().toLowerCase()
  const matches = (client: Client) => `${client.name} ${client.email}`.toLowerCase().includes(query)

  function addClient(input: Pick<Client, 'name' | 'email' | 'plan'>) {
    const client: Client = {
      ...input,
      id: `new-${clients.length + 1}`,
      status: 'active',
      billedOn: 'Just now',
      method: 'Card on file',
    }
    setClients([client, ...clients])
    setNewest(client)
    setToast(`${client.name} was added to your clients.`)
  }

  return (
    <main className="dashboard">
      <header className="dashboard-head">
        <h1 ref={heading} tabIndex={-1}>
          Dashboard
          <span className="chip info">Sample data</span>
        </h1>
        <p>Welcome back, {user.name}. Here’s how your subscriptions are doing.</p>
      </header>
      <div className="dashboard-grid">
        <RevenueCard clients={clients} />
        <BalanceCard onCreateClient={() => setCreating(true)} />
        <RevenueHistory clients={clients} />
        <PaymentsCard clients={clients} search={matches} />
        <ClientsCard
          clients={clients}
          search={matches}
          newestId={newest?.id}
          onCreateClient={() => setCreating(true)}
        />
        <WebhooksCard />
      </div>
      <p className="toast" role="status">
        {toast}
      </p>
      {creating && (
        <CreateClientDialog existing={clients} onCreate={addClient} onClose={() => setCreating(false)} />
      )}
    </main>
  )
}
