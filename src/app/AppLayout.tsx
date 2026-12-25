import './app-layout.css'
import { useEffect, useRef, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { config } from '@/config'
import { useSignOut, useUser } from '@/features/auth'
import {
  BellIcon,
  CardIcon,
  HomeIcon,
  LayersIcon,
  LogoMark,
  RepeatIcon,
  SearchIcon,
  SignOutIcon,
  UsersIcon,
  WebhookIcon,
} from '@/shared/components/Icons'
import { SearchContext } from '@/shared/lib/search'

// Clients, Payments and Webhooks are sections of the dashboard until they get their own pages.
const NAV = [
  { label: 'Dashboard', icon: <HomeIcon />, href: '#top' },
  { label: 'Clients', icon: <UsersIcon />, href: '#clients' },
  { label: 'Payments', icon: <CardIcon />, href: '#payments' },
  { label: 'Webhooks', icon: <WebhookIcon />, href: '#webhooks' },
  { label: 'Plans', icon: <LayersIcon /> },
  { label: 'Subscriptions', icon: <RepeatIcon /> },
]

const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent)

/** Frame for every signed-in page: sidebar, top bar, and the page itself. */
export function AppLayout() {
  const user = useUser()
  const { signOut, busy, error } = useSignOut()
  const [search, setSearch] = useState('')
  const searchBox = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchBox.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className="app" id="top">
      <div className="app-frame">
        <aside className="sidebar">
          <p className="sidebar-brand">
            <LogoMark />
            {config.brand}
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

        <div className="app-main">
          <header className="topbar">
            <form
              className="search"
              role="search"
              onSubmit={(event) => {
                event.preventDefault()
                document.getElementById('clients')?.scrollIntoView()
              }}
            >
              <SearchIcon />
              <input
                ref={searchBox}
                type="search"
                aria-label="Search clients and payments"
                placeholder="Search clients…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <kbd aria-hidden="true">{isMac ? '⌘ K' : 'Ctrl K'}</kbd>
            </form>
            <a className="bell" href="#webhooks" aria-label="1 alert: a webhook endpoint is failing">
              <BellIcon />
            </a>
            <div className="profile">
              <span className="avatar" aria-hidden="true">
                {user.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="profile-text">
                <strong>{user.name}</strong>
                <span>{user.email}</span>
              </span>
            </div>
          </header>
          <SearchContext value={search}>
            <Outlet />
          </SearchContext>
        </div>
      </div>
    </div>
  )
}
