/** Title block shared by the auth pages and the error message. */
import { type ReactNode, useEffect, useRef } from 'react'
import { site } from '@/config/site'

interface PageProps {
  eyebrow: string
  title: string
  subtitle: ReactNode
  children?: ReactNode
}

/**
 * Heading block plus content. Also sets the tab title and focuses the first field. Direct children,
 * and direct children of a form, rise in one by one.
 */
export function Page({ eyebrow, title, subtitle, children }: PageProps) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.title = `${title} · ${site.brand}`
  }, [title])

  useEffect(() => {
    // On touch screens, don't open the keyboard uninvited, except for codes.
    const selector = window.matchMedia('(pointer: coarse)').matches
      ? '[data-initial-focus="always"]'
      : '[data-initial-focus]'
    const target =
      root.current?.querySelector<HTMLElement>(selector) ?? root.current?.querySelector<HTMLElement>('h1')
    target?.focus({ preventScroll: true })
  }, [])

  return (
    <div className="page" ref={root}>
      <p className="eyebrow">{eyebrow}</p>
      <h1 tabIndex={-1}>{title}</h1>
      <p className="subtitle">{subtitle}</p>
      {children}
    </div>
  )
}
