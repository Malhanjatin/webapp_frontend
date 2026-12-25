interface SiteConfig {
  brand: string
  /** Shown on the left panel, one entry per line. */
  headline: readonly [string, string]
  tagline: string
  /** Optional image URL. When set, it replaces the animated dunes. */
  panelImage?: string
}

export const config: SiteConfig = {
  brand: 'Openartistic',
  headline: ['AI Generative', 'Anything you can Imagine'],
  tagline: 'Generate any type of art with Openartistic',
  panelImage: undefined,
}
