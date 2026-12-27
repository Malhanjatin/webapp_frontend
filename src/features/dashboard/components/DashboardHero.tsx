/** Welcome headline of the dashboard. */
import '../styles/hero.css'
import { useContext } from 'react'
import { createPortal } from 'react-dom'
import { site } from '@/config/site'
import { ArrowRightIcon } from '@/shared/components/Icons'
import { HeroSlotContext } from '@/shared/contexts/heroSlot'

/**
 * The large headline above the dashboard frame. AppLayout provides the place for it.
 *
 * @param props.onCreateClient - Called by its button.
 */
export function DashboardHero({ onCreateClient }: { onCreateClient: () => void }) {
  const slot = useContext(HeroSlotContext)
  if (!slot) return null
  return createPortal(
    <section className="hero" aria-label={`Welcome to ${site.brand}`}>
      <p className="hero-title">
        Stay ahead of every <em className="accent-text">Renewal.</em>
      </p>
      <p className="hero-text">
        {site.brand} brings your clients, payments and webhooks into one dashboard, so you can catch failed
        payments early and keep your revenue growing.
      </p>
      <button type="button" className="outline-button" onClick={onCreateClient}>
        Add a client
        <ArrowRightIcon />
      </button>
    </section>,
    slot,
  )
}
