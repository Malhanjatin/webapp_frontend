/** Features section of the website. */
import '../styles/showcase.css'
import type { ReactNode } from 'react'
import { site } from '@/config/site'
import type { Client } from '@/features/clients'
import { BalanceCard } from '@/features/payments'
import { RevenueCard } from '@/features/revenue'
import { WebhooksCard } from '@/features/webhooks'
import { AlertIcon } from '@/shared/components/Icons'
import { MiniChart } from './MiniChart'
import { MiniClients } from './MiniClients'
import { SectionHeading } from './SectionHeading'

const nothing = () => {}

/**
 * Tiles that show the product with its real dashboard cards.
 *
 * @param props.clients - Sample clients that fill the cards.
 */
export function Showcase({ clients }: { clients: Client[] }) {
  const failed = clients.find((client) => client.status === 'past_due')
  return (
    <section className="showcase" id="features">
      <SectionHeading
        eyebrow={`Meet ${site.brand}`}
        title="Your Entire Billing"
        accent="In One Place."
        text={`${site.brand} shows you who pays, what they pay and what needs attention, before the next renewal.`}
      />
      <div className="showcase-grid">
        <Tile
          title="Monthly Recurring Revenue"
          text="Know exactly what comes in every month, with paying clients, average value and failed payments side by side."
          overlay={
            failed && (
              <p className="white-note">
                <AlertIcon />
                {failed.name}’s payment failed
              </p>
            )
          }
        >
          <RevenueCard clients={clients} />
        </Tile>
        <Tile title="Revenue History" text="Follow your revenue through the year and see which plans drive it.">
          <MiniChart clients={clients} />
        </Tile>
        <Tile
          title="Client List"
          text="Keep every client organized with their plan, price and payment status."
        >
          <MiniClients clients={clients} />
        </Tile>
        <Tile
          title="Webhook Monitoring"
          text="See which endpoints are healthy, and spot a failing one before your customers do."
        >
          <WebhooksCard />
        </Tile>
        <Tile title="Balance and Payouts" text="Check what’s available now and when your next payout arrives.">
          <BalanceCard onCreateClient={nothing} />
        </Tile>
      </div>
    </section>
  )
}

interface TileProps {
  title: string
  text: string
  /** Drawn over the picture, outside its fade. */
  overlay?: ReactNode
  /** The picture. */
  children: ReactNode
}

/** One tile: a picture that can't be clicked, a title and a text. */
function Tile({ title, text, overlay, children }: TileProps) {
  return (
    <article className="tile site-card">
      <div className="tile-picture" inert>
        <div className="tile-fade">{children}</div>
        {overlay}
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  )
}
