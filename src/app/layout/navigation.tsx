/** The list of sidebar menu items, kept apart from how they look. */
import { CardIcon, HomeIcon, LayersIcon, RepeatIcon, UsersIcon, WebhookIcon } from '@/shared/components/Icons'

// The sidebar menu. An item without href shows as "Soon".
// Clients, Payments and Webhooks are sections of the dashboard until they get their own pages.
export const NAV = [
  { label: 'Dashboard', icon: <HomeIcon />, href: '#top' },
  { label: 'Clients', icon: <UsersIcon />, href: '#clients' },
  { label: 'Payments', icon: <CardIcon />, href: '#payments' },
  { label: 'Webhooks', icon: <WebhookIcon />, href: '#webhooks' },
  { label: 'Plans', icon: <LayersIcon /> },
  { label: 'Subscriptions', icon: <RepeatIcon /> },
]
