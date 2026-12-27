import '../styles/landing.css'
import { useClients } from '@/features/clients'
import { Closing } from './Closing'
import { Hero } from './Hero'
import { Pricing } from './Pricing'
import { Problem } from './Problem'
import { Showcase } from './Showcase'
import { Steps } from './Steps'

/** Every section of the website, in order. Each one keeps its own text and styles. */
export function SiteSections({ titleAs }: { titleAs?: 'h1' | 'h2' }) {
  // Sample clients, so that the product pictures are the real dashboard cards.
  const { clients } = useClients()
  return (
    <div className="site-sections">
      <Hero clients={clients} titleAs={titleAs} />
      <Problem />
      <Showcase clients={clients} />
      <Pricing />
      <Steps />
      <Closing />
    </div>
  )
}
