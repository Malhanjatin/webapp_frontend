/** Top of the signed-in pages. What is typed in its search box reaches pages through SearchContext. */
import './styles/topbar.css'
import { useEffect, useRef } from 'react'
import { useUser } from '@/features/auth'
import { BellIcon, SearchIcon } from '@/shared/components/Icons'

const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent)

/**
 * Search box, alert bell and the user's name. Needs a signed-in user.
 *
 * @param props.search - Text in the search box.
 * @param props.onSearch - Called with the new text on every change.
 */
export function TopBar({ search, onSearch }: { search: string; onSearch: (text: string) => void }) {
  const user = useUser()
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
          onChange={(event) => onSearch(event.target.value)}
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
  )
}
