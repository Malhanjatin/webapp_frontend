/** Shows sign-in and sign-up as part of the public website. */
import './styles/entry.css'
import { Outlet, useLocation } from 'react-router-dom'
import { paths } from '@/config/paths'
import { SiteFooter, SiteHeader, SiteSections } from '@/features/landing'

const WITH_WEBSITE: string[] = [paths.login, paths.register]

/**
 * Puts the website around sign-in and sign-up. The later steps, such as codes, stay plain. The Outlet
 * keeps its place either way, so the animated panel never restarts.
 */
export function EntryLayout() {
  const website = WITH_WEBSITE.includes(useLocation().pathname)
  return (
    <div className={website ? 'site entry' : undefined}>
      {website && <SiteHeader />}
      <Outlet />
      {website && <SiteSections titleAs="h2" />}
      {website && <SiteFooter />}
    </div>
  )
}
