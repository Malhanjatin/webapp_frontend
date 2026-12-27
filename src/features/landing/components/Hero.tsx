/** First section of the website. */
import '../styles/hero.css'
import { Link } from 'react-router-dom'
import { getStartedPath } from '@/config/screens'
import { site } from '@/config/site'
import type { Client } from '@/features/clients'
import { ArrowRightIcon } from '@/shared/components/Icons'
import { DashboardPreview } from './DashboardPreview'

interface HeroProps {
  clients: Client[]
  /** h2 on pages that already have a main heading. */
  titleAs?: 'h1' | 'h2'
}

/** Headline, introduction, button and a picture of the dashboard. */
export function Hero({ clients, titleAs: Title = 'h1' }: HeroProps) {
  return (
    <section className="site-hero">
      <Title>
        Get Paid for Every <em className="accent-text">Subscription.</em>
      </Title>
      <p>
        {site.brand} brings your plans, clients, payments and webhooks into one dashboard, so you can bill on
        time, catch failed payments early, and keep your revenue growing.
      </p>
      <Link className="outline-button" to={getStartedPath}>
        Start for Free <ArrowRightIcon />
      </Link>
      <DashboardPreview clients={clients} />
    </section>
  )
}
