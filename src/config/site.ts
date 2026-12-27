interface SiteConfig {
  brand: string
  /** Shown on the left panel, one entry per line. The second line gets the gradient. */
  headline: readonly [string, string]
  tagline: string
  /** Optional image URL. When set, it replaces the animated dunes. */
  panelImage?: string
}

/** Brand name and the text on the left panel. */
export const site: SiteConfig = {
  brand: 'PayOpps',
  headline: ['Subscriptions that', 'renew themselves.'],
  tagline: 'We run your plans, payments and webhooks. You run your business.',
  panelImage: undefined,
}
