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

export const HomeIcon = () => (
  <Icon>
    <path d="M4 10.5 12 4l8 6.5V18a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 18ZM12 15v2.5" />
  </Icon>
)

export const UsersIcon = () => (
  <Icon>
    <circle cx="9" cy="8.5" r="3.5" />
    <path d="M2.5 20c.4-3.5 2.9-5.5 6.5-5.5s6.1 2 6.5 5.5M16 5.3a3.5 3.5 0 0 1 0 6.4M18 14.9c2 .8 3.2 2.5 3.5 5.1" />
  </Icon>
)

export const CardIcon = () => (
  <Icon>
    <rect x="2.5" y="5" width="19" height="14" rx="3" />
    <path d="M2.5 10h19M6.5 15h3" />
  </Icon>
)

export const WebhookIcon = () => (
  <Icon>
    <circle cx="12" cy="6.5" r="3" />
    <circle cx="5.5" cy="17" r="3" />
    <circle cx="18.5" cy="17" r="3" />
    <path d="M10.4 9.1 7.1 14.5M13.6 9.1l3.3 5.4M8.5 17h7" />
  </Icon>
)

export const LayersIcon = () => (
  <Icon>
    <path d="m12 3.5 9 4.8-9 4.8-9-4.8ZM3 12.5l9 4.8 9-4.8M3 16.5l9 4.8 9-4.8" />
  </Icon>
)

export const RepeatIcon = () => (
  <Icon>
    <path d="M4 11V9.5A3.5 3.5 0 0 1 7.5 6H20m-3-3 3 3-3 3M20 13v1.5a3.5 3.5 0 0 1-3.5 3.5H4m3 3-3-3 3-3" />
  </Icon>
)

export const SignOutIcon = () => (
  <Icon>
    <path d="M10 4H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h3M15 8l4.5 4L15 16M19 12H9.5" />
  </Icon>
)

export const SearchIcon = () => (
  <Icon>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4.5 4.5" />
  </Icon>
)

export const BellIcon = () => (
  <Icon>
    <path d="M6 10a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4S6 15 6 10ZM10 20h4" />
  </Icon>
)

export const PlusIcon = () => (
  <Icon>
    <path d="M12 5v14M5 12h14" />
  </Icon>
)

export const CloseIcon = () => (
  <Icon>
    <path d="m6 6 12 12M18 6 6 18" />
  </Icon>
)

export const ArrowRightIcon = () => (
  <Icon>
    <path d="M5 12h14m-5.5-5.5L19 12l-5.5 5.5" />
  </Icon>
)

export const AlertIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5v5.5M12 16.3v.1" />
  </Icon>
)

export const CheckIcon = () => (
  <Icon>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Icon>
)

export const ClockIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3.5 2" />
  </Icon>
)

export const WalletIcon = () => (
  <Icon>
    <path d="M17 7V5.5A1.5 1.5 0 0 0 15 4H6a3 3 0 0 0 0 6h12.5A1.5 1.5 0 0 1 20 11.5v7a1.5 1.5 0 0 1-1.5 1.5H6a3 3 0 0 1-3-3V7M16 15h.1" />
  </Icon>
)

export const ChartIcon = () => (
  <Icon>
    <path d="M5 20v-7M12 20V4M19 20v-11" />
  </Icon>
)

export const CalendarIcon = () => (
  <Icon>
    <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </Icon>
)
