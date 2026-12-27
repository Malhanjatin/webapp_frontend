/**
 * Controls the scroll position when the address changes. The browser does this only for full page
 * loads.
 */
import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { paths, sectionPaths } from '@/config/paths'
import { reducedMotion } from '@/shared/utils/motion'

/** Whether a path is the public website or one of its sections. */
const isWebsite = (path?: string) => path === paths.home || sectionPaths.includes(path ?? '')

/** Opens each page at its top, and the website's section addresses at their section. */
export function ScrollManager() {
  const { key, pathname } = useLocation()
  const type = useNavigationType()
  const previous = useRef<string>(undefined)

  useLayoutEffect(() => {
    // Glide within the website; coming from another page, start in the right place.
    const glide = isWebsite(previous.current) && isWebsite(pathname) && !reducedMotion.matches
    const behavior = glide ? 'smooth' : 'instant'
    previous.current = pathname

    const section = sectionPaths.includes(pathname) ? document.getElementById(pathname.slice(1)) : null
    if (section) {
      section.tabIndex = -1
      section.focus({ preventScroll: true })
      section.scrollIntoView({ behavior })
    } else if (type !== 'POP') {
      // Back and forward keep the browser's own position.
      window.scrollTo({ top: 0, behavior })
    }
  }, [key, pathname, type])

  return null
}
