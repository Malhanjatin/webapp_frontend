/** Two tabs share one session cookie. The second tab is played by a BroadcastChannel. */
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { type FakeBackend, startFakeBackend, USER } from './fakeBackend'
import { dashboard, openApp, signInPage, submitSignIn } from './openApp'

let backend: FakeBackend
let otherTab: BroadcastChannel
let heard: unknown[]
beforeEach(async () => {
  backend = startFakeBackend()
  heard = []
  otherTab = new BroadcastChannel('payopps-session')
  otherTab.onmessage = ({ data }) => heard.push(data)
  await openApp('/login')
  submitSignIn()
  await dashboard()
})
afterEach(() => otherTab.close())

/** The request code the open app is using, for requests no page makes yet. */
const load = () => import('@/shared/api')
/** Waits until the other tab has heard this many messages. */
const nextMessage = async (count: number) => {
  while (heard.length < count) await new Promise((resolve) => setTimeout(resolve, 5))
}

describe('other tabs', () => {
  it('hears about sign-in and sign-out, and nothing more', async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
    await signInPage()
    await nextMessage(2)
    expect(heard).toEqual(['signed-in', 'signed-out'])
  })

  it('signs this tab out when another one does', async () => {
    backend.cookie = false
    otherTab.postMessage('signed-out')
    await signInPage()
    expect(screen.queryByText(new RegExp(USER.name))).toBeNull()

    // The token is gone too: the next request has to ask for a new one, and fails.
    const { authedRequest } = await load()
    await expect(authedRequest('/auth/me', { method: 'GET' })).rejects.toMatchObject({ kind: 'unauthorized' })
    expect(backend.countOf('GET /auth/me')).toBe(0)
  })

  it('shows the new person when someone else signs in in another tab', async () => {
    backend.user = { ...USER, id: 'u2', name: 'Ben Okoro', email: 'ben@example.com' }
    otherTab.postMessage('signed-in')
    await screen.findByText(/Welcome back, Ben Okoro/)
    expect(screen.queryByText(/Asha Rao/)).toBeNull()
  })

  it('drops an answer that arrives after the session changed', async () => {
    let answer: (response: Response) => void = () => {}
    backend.override['/clients'] = () => new Promise((resolve) => (answer = resolve))
    const { authedRequest } = await load()
    const late = authedRequest('/clients', { method: 'GET' })
    otherTab.postMessage('signed-out')
    await signInPage()
    answer(new Response('{"secret":"previous person"}'))
    await expect(late).rejects.toMatchObject({ kind: 'unauthorized' })
  })

  it('never repeats an old request as the new person', async () => {
    let answer: (response: Response) => void = () => {}
    backend.override['/clients'] = () => new Promise((resolve) => (answer = resolve))
    const { authedRequest } = await load()
    const late = authedRequest('/clients', { method: 'POST', body: {} })
    backend.user = { ...USER, name: 'Ben Okoro' }
    otherTab.postMessage('signed-in')
    await screen.findByText(/Welcome back, Ben Okoro/)
    answer(new Response('{}', { status: 401 }))
    await expect(late).rejects.toMatchObject({ kind: 'unauthorized' })
    expect(backend.countOf('POST /clients')).toBe(1)
  })

  it('does not give the new person a refresh that the old one started', async () => {
    let answer: (response: Response) => void = () => {}
    backend.issueToken() // This tab's token is no longer accepted.
    backend.override['/auth/refresh'] = () => new Promise((resolve) => (answer = resolve))
    const { authedRequest } = await load()
    const late = authedRequest('/auth/me', { method: 'GET' })
    await waitFor(() => expect(backend.countOf('POST /auth/refresh')).toBe(1))

    delete backend.override['/auth/refresh']
    backend.user = { ...USER, name: 'Ben Okoro' }
    otherTab.postMessage('signed-in')
    await screen.findByText(/Welcome back, Ben Okoro/)
    expect(backend.countOf('POST /auth/refresh')).toBe(2)

    answer(new Response(JSON.stringify({ accessToken: 'token-of-previous-person' })))
    await expect(late).rejects.toMatchObject({ kind: 'unauthorized' })
  })

  it('ignores messages it doesn’t know', async () => {
    otherTab.postMessage({ type: 'signed-out' })
    await new Promise((resolve) => setTimeout(resolve, 50))
    await dashboard()
  })
})
