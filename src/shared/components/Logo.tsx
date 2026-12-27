/** The PayOpps logo. */
import { site } from '@/config/site'

/**
 * The logo: a renewal loop around a coin, and the brand name. The favicon in
 * index.html uses the same shape. Animate only one per page, so they don't compete.
 */
export function Logo({ animated = false }: { animated?: boolean }) {
  return (
    <span className="logo" data-animated={animated ? '' : undefined}>
      <span className="logo-tile" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <path
            className="logo-loop"
            d="M20.5 10.2A8.7 8.7 0 0 0 4.6 7.4M3.5 13.8a8.7 8.7 0 0 0 15.9 2.8M4.2 3.2v4.4h4.4M19.8 20.8v-4.4h-4.4"
          />
          <circle className="logo-coin" cx="12" cy="12" r="3" />
        </svg>
      </span>
      <span className="logo-name">{site.brand}</span>
    </span>
  )
}
