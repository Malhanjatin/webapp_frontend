/** Helpers that use the app the way a person does: open an address, sign in, reload. */
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { vi } from 'vitest'
import { PASSWORD, USER } from './fakeBackend'

/**
 * Opens the app at an address, as a fresh page load. Everything the app held in
 * memory is gone; only the fake backend's cookie survives, as in a browser.
 *
 * @param address - Path and optional query, such as "/login".
 */
export async function openApp(address: string) {
  cleanup()
  vi.resetModules()
  window.history.replaceState(null, '', address)
  const { App } = await import('@/app/App')
  render(<App />)
}

/** Reloads the current address. */
export const reload = () => openApp(window.location.pathname + window.location.search)

/** Types into the sign-in form and submits it. */
export function submitSignIn(email = USER.email, password = PASSWORD) {
  fireEvent.change(screen.getByLabelText('Email address'), { target: { value: email } })
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: password } })
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
}

/** Resolves once the dashboard is on screen. */
export const dashboard = () => screen.findByRole('heading', { level: 1, name: /^Dashboard/ })

/** Resolves once the sign-in form is on screen. */
export const signInPage = () => screen.findByRole('heading', { level: 1, name: 'Welcome Back!' })
