import type { ReactNode } from 'react'

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export const MailIcon = () => (
  <Icon>
    <rect x="2.5" y="3" width="19" height="18" rx="4" />
    <path d="m7 9 3.6 2.7a2.4 2.4 0 0 0 2.8 0L17 9" />
  </Icon>
)

export const LockIcon = () => (
  <Icon>
    <rect x="3" y="9.5" width="18" height="12" rx="3.5" />
    <path d="M7 9.5V7a5 5 0 0 1 10 0v2.5M12 14v3" />
  </Icon>
)

export const UserIcon = () => (
  <Icon>
    <circle cx="12" cy="8" r="3.75" />
    <path d="M5 20c.6-3.6 3.3-5.5 7-5.5s6.4 1.9 7 5.5" />
  </Icon>
)

export const EyeIcon = ({ crossed }: { crossed: boolean }) => (
  <Icon>
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
    <circle cx="12" cy="12" r="2.75" />
    {crossed && <path d="m4 4 16 16" />}
  </Icon>
)

/** A renewal loop around a coin. The favicon in index.html uses the same shape. */
export const LogoMark = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M20.5 10.2A8.7 8.7 0 0 0 4.6 7.4M3.5 13.8a8.7 8.7 0 0 0 15.9 2.8M4.2 3.2v4.4h4.4M19.8 20.8v-4.4h-4.4"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="12" r="3" fill="currentColor" />
  </svg>
)
