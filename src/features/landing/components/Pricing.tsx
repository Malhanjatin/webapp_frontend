/** Pricing section of the website. */
import '../styles/pricing.css'
import { Link } from 'react-router-dom'
import { getStartedPath } from '@/config/screens'
import { site } from '@/config/site'
import { CheckIcon } from '@/shared/components/Icons'
import { SectionHeading } from './SectionHeading'

/** PLACEHOLDERS: confirm prices, limits and features before launch. */
const OFFERS = [
  {
    name: 'Free',
    text: 'For new businesses that want a simple way to bill their first clients.',
    price: '$0',
    action: 'Get Started',
    features: ['Up to 5 clients', 'Payment overview', 'Revenue dashboard', '1 webhook endpoint'],
  },
  {
    name: 'Pro',
    text: `The complete ${site.brand} experience, with no limits on clients, plans or webhooks.`,
    price: '$29',
    action: 'Choose Pro',
    popular: true,
    features: [
      'Unlimited clients',
      'Unlimited plans',
      'Revenue history by plan',
      'Failed payment alerts',
      'Unlimited webhook endpoints',
      'Delivery monitoring',
    ],
  },
]

/** One card per offer. */
export function Pricing() {
  return (
    <section className="pricing" id="pricing">
      <SectionHeading align="start" eyebrow="Simple pricing" title="Everything You Need" accent="From Client One." />
      <div className="pricing-grid">
        {OFFERS.map((offer) => (
          <article key={offer.name} className="offer site-card" data-popular={offer.popular ? '' : undefined}>
            {offer.popular && <p className="offer-badge">Most Popular</p>}
            <h3>{offer.name}</h3>
            <p className="offer-text">{offer.text}</p>
            <p className="offer-price">{offer.price} /month</p>
            <Link className={offer.popular ? 'outline-button' : 'pill-button'} to={getStartedPath}>
              {offer.action}
            </Link>
            <ul>
              {offer.features.map((feature) => (
                <li key={feature}>
                  <CheckIcon />
                  {feature}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  )
}
