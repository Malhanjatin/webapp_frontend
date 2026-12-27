/** Left side of the signed-in pages. */
import './styles/sidebar.css'
import { useSignOut } from '@/features/auth'
import { SignOutIcon } from '@/shared/components/Icons'
import { Logo } from '@/shared/components/Logo'
import { NAV } from './navigation'

/** The menu and the sign-out button of the signed-in pages. */
export function Sidebar() {
  const { signOut, busy, error } = useSignOut()
  return (
    <aside className="sidebar">
      <p className="sidebar-brand">
        <Logo animated />
      </p>
      <nav aria-label="Main">
        <p className="sidebar-heading">Main menu</p>
        {NAV.map(({ label, icon, href }) =>
          href ? (
            <a key={label} href={href} aria-current={href === '#top' ? 'page' : undefined}>
              {icon}
              {label}
            </a>
          ) : (
            <span key={label} className="nav-soon">
              {icon}
              {label}
              <small>Soon</small>
            </span>
          ),
        )}
      </nav>
      <div className="sidebar-account">
        <p className="sidebar-heading">Account</p>
        <button type="button" onClick={signOut} aria-disabled={busy || undefined}>
          <SignOutIcon />
          {busy ? 'Signing out…' : 'Sign out'}
        </button>
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </aside>
  )
}
