/** / and its section addresses: the public website. */
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { paths } from '@/config/paths'
import { site } from '@/config/site'
import { SiteFooter } from '../components/SiteFooter'
import { SiteHeader } from '../components/SiteHeader'
import { SiteSections } from '../components/SiteSections'

const TITLES: Record<string, string> = {
  [paths.product]: 'Product',
  [paths.features]: 'Features',
  [paths.pricing]: 'Pricing',
  [paths.howItWorks]: 'How It Works',
}

/** The public website. ScrollManager moves to the section named in the address. */
export function LandingPage() {
  const section = TITLES[useLocation().pathname]

  useEffect(() => {
    document.title = section
      ? `${section} · ${site.brand}`
      : `${site.brand} · Subscription billing, clients and webhooks`
  }, [section])

  return (
    <div className="site">
      <SiteHeader />
      <main>
        <SiteSections />
      </main>
      <SiteFooter />
    </div>
  )
}
