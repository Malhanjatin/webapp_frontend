interface SiteConfig {
  brand: string
  /** Shown on the left panel, one entry per line. The second line is set in italics. */
  headline: readonly [string, string]
  tagline: string
  /** Optional image URL. When set, it replaces the animated dunes. */
  panelImage?: string
}

export const config: SiteConfig = {
  brand: 'PayOpps',
  headline: ['Subscriptions that', 'renew themselves.'],
  tagline: 'We run your plans, payments and webhooks. You run your business.',
  panelImage: undefined,
}
