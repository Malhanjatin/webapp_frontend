/** Footer of the website. */
import '../styles/footer.css'
import { type FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import { paths } from '@/config/paths'
import { screens } from '@/config/screens'
import { site } from '@/config/site'
import { useSignUp } from '@/features/auth'
import { ArrowUpIcon } from '@/shared/components/Icons'
import { Logo } from '@/shared/components/Logo'

/** Without an address an item shows as "Soon". */
const COLUMNS: { title: string; links: { label: string; to?: string }[] }[] = [
  {
    title: 'Product',
    links: [
      { label: 'Overview', to: paths.home },
      { label: 'Features', to: paths.features },
      { label: 'Pricing', to: paths.pricing },
      { label: 'How It Works', to: paths.howItWorks },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Sign In', to: paths.login },
      ...(screens.signUp ? [{ label: 'Create Account', to: paths.register }] : []),
      ...(screens.passwordReset ? [{ label: 'Reset Password', to: paths.forgotPassword }] : []),
      { label: 'Dashboard', to: paths.dashboard },
    ],
  },
  { title: 'Resources', links: [{ label: 'Help Center' }, { label: 'API Guides' }, { label: 'Contact' }] },
  { title: 'Legal', links: [{ label: 'Privacy Policy' }, { label: 'Terms of Service' }] },
]

/**
 * Email box, link columns and the back-to-top button. The box opens sign-in or sign-up; it isn't a
 * newsletter.
 */
export function SiteFooter() {
  const signUp = useSignUp()
  const [email, setEmail] = useState('')

  function submit(event: FormEvent) {
    event.preventDefault()
    signUp(email.trim())
  }

  return (
    <footer className="site-footer">
      <div className="site-footer-about">
        <p className="site-brand">
          <Logo />
        </p>
        <p>{site.tagline}</p>
        <form onSubmit={submit}>
          <input
            type="email"
            required
            aria-label="Email to sign up with"
            autoComplete="email"
            placeholder="Enter your email…"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <button type="submit" className="pill-button primary">
            Get Started
          </button>
        </form>
      </div>
      {COLUMNS.map(({ title, links }) => (
        <div key={title}>
          <h2>{title}</h2>
          <ul>
            {links.map(({ label, to }) => (
              <li key={label}>
                {to ? (
                  <Link to={to}>{label}</Link>
                ) : (
                  <span>
                    {label} <small>Soon</small>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
      <button type="button" className="to-top" onClick={() => window.scrollTo({ top: 0 })} aria-label="Back to top">
        <ArrowUpIcon />
      </button>
    </footer>
  )
}
