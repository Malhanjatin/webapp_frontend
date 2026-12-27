/** Header of the website. */
import '../styles/header.css'
import { Link, NavLink } from 'react-router-dom'
import { paths } from '@/config/paths'
import { getStartedPath } from '@/config/screens'
import { useSignedIn } from '@/features/auth'
import { ArrowRightIcon } from '@/shared/components/Icons'
import { Logo } from '@/shared/components/Logo'

const LINKS = [
  { label: 'Product', to: paths.product },
  { label: 'Features', to: paths.features },
  { label: 'Pricing', to: paths.pricing },
  { label: 'How It Works', to: paths.howItWorks },
]

/** Announcement, logo, section links, and buttons that depend on whether someone is signed in. */
export function SiteHeader() {
  const signedIn = useSignedIn()
  return (
    <>
      <p className="announcement">
        <span>Every renewal, billed on time.</span>
        <Link to={getStartedPath}>
          Get Started <ArrowRightIcon />
        </Link>
      </p>
      <header className="site-header">
        <Link className="site-brand" to={paths.home}>
          <Logo animated />
        </Link>
        <nav aria-label="Website">
          {LINKS.map(({ label, to }) => (
            <NavLink key={to} to={to}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="site-header-actions">
          {signedIn ? (
            <Link className="pill-button primary" to={paths.dashboard}>
              Open Dashboard
            </Link>
          ) : (
            <>
              <Link className="pill-button" to={paths.login}>
                Sign In
              </Link>
              <Link className="pill-button primary" to={getStartedPath}>
                Get Started
              </Link>
            </>
          )}
        </div>
      </header>
    </>
  )
}
