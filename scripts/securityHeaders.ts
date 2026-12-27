/**
 * The security headers the site must be served with. The host sends them, so the same
 * values have to be set there; docs/SECURITY.md shows how. `npm run preview` sends them
 * too, so the built app can be tried with them.
 */
import type { Plugin } from 'vite'

/**
 * Builds the headers.
 *
 * @param apiAddress - The value of VITE_API_BASE_URL. Only an address on another site changes the result.
 * @returns Header names and values, for every response.
 */
export function securityHeaders(apiAddress = '/v1'): Record<string, string> {
  const api = URL.canParse(apiAddress) ? ` ${new URL(apiAddress).origin}` : ''
  return {
    'Content-Security-Policy': [
      "default-src 'self'",
      // Attack: injected scripts. Only our own files run; inline code and eval don't.
      "script-src 'self'",
      "style-src 'self'",
      // Two small font files and the icons are inside the CSS and HTML as data: addresses.
      "font-src 'self' data:",
      "img-src 'self' data:",
      // Attack: an injected script sending data away. Only our own API can be called.
      `connect-src 'self'${api}`,
      "object-src 'none'",
      // Attack: an injected <base> or <form> sending links or passwords to another site.
      "base-uri 'none'",
      "form-action 'self'",
      // Attack: clickjacking, where another site shows ours in an invisible frame.
      "frame-ancestors 'none'",
    ].join('; '),
    // Other sites learn our domain from a link, never the page.
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    // Attack: a file with another type being run as a script.
    'X-Content-Type-Options': 'nosniff',
    // The app needs none of these, so an injected script can't ask for them either.
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  }
}

/**
 * Creates the Vite plugin that sends the headers from `npm run preview`.
 * The development server doesn't get them, because Vite itself needs inline scripts there.
 */
export function previewWithSecurityHeaders(): Plugin {
  return {
    name: 'preview-with-security-headers',
    configResolved(config) {
      config.preview.headers = securityHeaders(config.env.VITE_API_BASE_URL)
    },
  }
}
