/** The dashboard's panel. */
import type { ReactNode } from 'react'

interface CardProps {
  id?: string
  title: string
  icon: ReactNode
  className?: string
  /** Controls at the right of the title. */
  actions?: ReactNode
  children: ReactNode
}

/** Panel with an icon, a title and optional controls. An id makes it a target for menu links. */
export function Card({ id, title, icon, className = '', actions, children }: CardProps) {
  return (
    <section className={`card ${className}`} id={id} aria-label={title}>
      <header className="card-head">
        <h2>
          {icon}
          {title}
        </h2>
        {actions}
      </header>
      {children}
    </section>
  )
}
