/** Picture of the dashboard for the website. Real cards, so it can't go out of date. */
import '../styles/preview.css'
import type { Client } from '@/features/clients'
import { BalanceCard, PaymentsCard } from '@/features/payments'
import { RevenueCard, RevenueHistory } from '@/features/revenue'
import {
  BellIcon,
  CardIcon,
  HomeIcon,
  LayersIcon,
  RepeatIcon,
  SearchIcon,
  UsersIcon,
  WebhookIcon,
} from '@/shared/components/Icons'
import { Logo } from '@/shared/components/Logo'

const MENU = [
  { label: 'Dashboard', icon: <HomeIcon /> },
  { label: 'Clients', icon: <UsersIcon /> },
  { label: 'Payments', icon: <CardIcon /> },
  { label: 'Webhooks', icon: <WebhookIcon /> },
  { label: 'Plans', icon: <LayersIcon /> },
  { label: 'Subscriptions', icon: <RepeatIcon /> },
]

const nothing = () => {}

/** A picture of the dashboard made of its real cards. inert: it can't be clicked, focused or read out. */
export function DashboardPreview({ clients }: { clients: Client[] }) {
  return (
    <div className="preview" inert>
      <div className="preview-menu">
        <p className="preview-brand">
          <Logo />
        </p>
        <p className="preview-label">Main menu</p>
        {MENU.map(({ label, icon }, i) => (
          <p key={label} data-current={i === 0 ? '' : undefined}>
            {icon}
            {label}
          </p>
        ))}
      </div>
      <div className="preview-main">
        <div className="preview-top">
          <div>
            <strong>Dashboard</strong>
            <p>Your subscriptions at a glance.</p>
          </div>
          <p className="preview-search">
            <SearchIcon /> Search clients…
          </p>
          <BellIcon />
        </div>
        <div className="preview-grid">
          <RevenueCard clients={clients} />
          <BalanceCard onCreateClient={nothing} />
          <RevenueHistory clients={clients} />
          <PaymentsCard clients={clients} search={() => true} />
        </div>
      </div>
    </div>
  )
}
