/** Signing in, staying signed in, refreshing and signing out, through the real pages. */
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type FakeBackend, PASSWORD, startFakeBackend, USER } from './fakeBackend'
import { dashboard, openApp, reload, signInPage, submitSignIn } from './openApp'

let backend: FakeBackend
beforeEach(() => {
  backend = startFakeBackend()
})

const passwordBox = () => screen.getByLabelText<HTMLInputElement>('Password')

/** Signs in through the form and waits for the dashboard. */
async function signIn() {
  await openApp('/login')
  submitSignIn()
  await dashboard()
}

describe('sign-in', () => {
  it('opens the dashboard with the right password', async () => {
    await signIn()
    expect(window.location.pathname).toBe('/dashboard')
    expect(screen.getByText(new RegExp(`Welcome back, ${USER.name}`))).toBeTruthy()
  })

  it('stays on the page and explains when the password is wrong', async () => {
    await openApp('/login')
    submitSignIn(USER.email, 'wrong')
    await screen.findByText('Email or password is incorrect.')
    expect(window.location.pathname).toBe('/login')
    expect(passwordBox().value).toBe('')
    expect(screen.getByLabelText<HTMLInputElement>('Email address').value).toBe(USER.email)
    // A wrong password is not an expired session.
    expect(backend.countOf('POST /auth/refresh')).toBe(0)
  })

  it('empties the password when the server can’t be reached', async () => {
    backend.override['/auth/login'] = () => Promise.reject(new TypeError('offline'))
    await openApp('/login')
    submitSignIn()
    await screen.findByText(/can’t reach the server/)
    expect(passwordBox().value).toBe('')
  })

  it('tells password managers which fields these are', async () => {
    await openApp('/login')
    expect(screen.getByLabelText('Email address').getAttribute('autocomplete')).toBe('username')
    expect(passwordBox().autocomplete).toBe('current-password')
    expect(passwordBox().type).toBe('password')
  })

  it('shows a message from the server as text, never as HTML', async () => {
    const attack = '<img src=x onerror="alert(1)">'
    backend.override['/auth/login'] = () =>
      new Response(JSON.stringify({ error: { code: 'validation_error', message: `email: ${attack}` } }), { status: 400 })
    await openApp('/login')
    submitSignIn()
    await screen.findByText(attack)
    expect(document.querySelector('img[src="x"]')).toBeNull()
  })

  it.each(['https://evil.example', '//evil.example', 'javascript:alert(1)'])(
    'ignores a redirect to %s in the address',
    async (target) => {
      const query = ['next', 'redirect', 'returnTo'].map((key) => `${key}=${encodeURIComponent(target)}`).join('&')
      await openApp(`/login?${query}`)
      submitSignIn()
      await dashboard()
      expect(window.location.href).toBe(`${window.location.origin}/dashboard`)
    },
  )

  it('keeps the token and password out of storage, the address and the console', async () => {
    const logs = (['log', 'info', 'warn', 'error'] as const).map((name) =>
      vi.spyOn(console, name).mockImplementation(() => {}),
    )
    await signIn()
    const written = JSON.stringify([
      { ...localStorage },
      { ...sessionStorage },
      document.cookie,
      window.location.href,
      window.history.state,
      logs.map((log) => log.mock.calls.map(String)),
    ])
    expect(written).not.toContain(backend.validToken)
    expect(written).not.toContain(PASSWORD)
  })
})

describe('protected dashboard', () => {
  it('sends a visitor without a session to sign in', async () => {
    await openApp('/dashboard')
    await signInPage()
    expect(window.location.pathname).toBe('/login')
  })

  it('keeps someone signed in after a reload', async () => {
    await signIn()
    await reload()
    await dashboard()
    expect(backend.countOf('POST /auth/refresh')).toBe(1)
  })

  it('offers to try again when the server is down, instead of signing out', async () => {
    backend.cookie = true
    backend.override['/auth/refresh'] = () => Promise.reject(new TypeError('offline'))
    await openApp('/dashboard')
    await screen.findByText(/can’t reach the server/)
    delete backend.override['/auth/refresh']
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    await dashboard()
  })
})

describe('refresh', () => {
  /** The request code the open app is using, for requests no page makes yet. */
  const load = () => import('@/shared/api')

  it('shares one refresh between requests that expire together', async () => {
    await signIn()
    backend.issueToken() // The app's token is no longer accepted.
    const { authedRequest } = await load()
    const results = await Promise.all([1, 2, 3, 4].map(() => authedRequest('/auth/me', { method: 'GET' })))
    expect(results).toHaveLength(4)
    expect(backend.countOf('POST /auth/refresh')).toBe(1)
  })

  it('gives up after one failed refresh and asks to sign in', async () => {
    await signIn()
    backend.cookie = false
    const { authedRequest } = await load()
    await expect(authedRequest('/auth/me', { method: 'GET' })).rejects.toMatchObject({ kind: 'unauthorized' })
    await signInPage()
    expect(backend.countOf('POST /auth/refresh')).toBe(1)
  })

  it('does not loop when the new token is refused too', async () => {
    await signIn()
    backend.override['/auth/me'] = () => new Response('{}', { status: 401 })
    const { authedRequest } = await load()
    await expect(authedRequest('/auth/me', { method: 'GET' })).rejects.toMatchObject({ kind: 'unauthorized' })
    expect(backend.countOf('GET /auth/me')).toBe(2)
    expect(backend.countOf('POST /auth/refresh')).toBe(1)
  })
})

describe('sign-out', () => {
  it('ends the session on the server and here, also after a reload', async () => {
    await signIn()
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
    await signInPage()
    expect(backend.cookie).toBe(false)
    await openApp('/dashboard')
    await signInPage()
  })

  it('says so and stays signed in when the server can’t be reached', async () => {
    await signIn()
    backend.override['/auth/logout'] = () => Promise.reject(new TypeError('offline'))
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
    await screen.findByText(/can’t reach the server/)
    await waitFor(() => expect(window.location.pathname).toBe('/dashboard'))
  })
})
