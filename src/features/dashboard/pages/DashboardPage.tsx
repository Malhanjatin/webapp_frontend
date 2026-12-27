/** /dashboard: the first page after signing in. */
import '../styles/dashboard.css'
import { useContext, useEffect, useRef, useState } from 'react'
import { site } from '@/config/site'
import { useUser } from '@/features/auth'
import { type Client, ClientsCard, CreateClientDialog, type NewClient, useClients } from '@/features/clients'
import { BalanceCard, PaymentsCard } from '@/features/payments'
import { RevenueCard, RevenueHistory } from '@/features/revenue'
import { WebhooksCard } from '@/features/webhooks'
import { Toast } from '@/shared/components/Toast'
import { SearchContext } from '@/shared/contexts/search'
import { DashboardHero } from '../components/DashboardHero'
import { Highlights } from '../components/Highlights'

/** Arranges cards from the other features. Each card, its data and its styles live in its own feature. */
export function DashboardPage() {
  const user = useUser()
  const { clients, newestId, addClient } = useClients()
  const [creating, setCreating] = useState(false)
  const [toast, setToast] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    document.title = `Dashboard · ${site.brand}`
    heading.current?.focus({ preventScroll: true })
  }, [])

  const query = useContext(SearchContext).trim().toLowerCase()
  /** Whether a client fits the text typed in the top bar. */
  const matches = (client: Client) => `${client.name} ${client.email}`.toLowerCase().includes(query)

  /** Adds the client and says so at the bottom of the screen. */
  function createClient(input: NewClient) {
    addClient(input)
    setToast(`${input.name} was added to your clients.`)
  }

  return (
    <main className="dashboard">
      <DashboardHero onCreateClient={() => setCreating(true)} />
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
          newestId={newestId}
          onCreateClient={() => setCreating(true)}
        />
        <WebhooksCard />
      </div>
      <Highlights clients={clients} />
      <Toast message={toast} onDone={() => setToast('')} />
      {creating && (
        <CreateClientDialog existing={clients} onCreate={createClient} onClose={() => setCreating(false)} />
      )}
    </main>
  )
}
