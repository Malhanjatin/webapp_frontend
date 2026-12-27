/** Screens without a backend are off, and nothing on the site leads to them. */
import { fireEvent, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { screens } from '@/config/screens'
import { type FakeBackend, startFakeBackend } from './fakeBackend'
import { openApp, signInPage, submitSignIn } from './openApp'

const OFF = [
  '/login/otp',
  '/register',
  '/signup',
  '/verify-email',
  '/verify-email/done',
  '/forgot-password',
  '/forgot-password/code',
  '/reset-password',
  '/reset-password/done',
]

let backend: FakeBackend
beforeEach(() => {
  backend = startFakeBackend()
})

describe('unfinished screens', () => {
  it('are all off', () => {
    expect(Object.values(screens)).toEqual([false, false, false, false, false, false])
  })

  it.each(OFF)('%s leads to sign in', async (address) => {
    await openApp(address)
    await signInPage()
    expect(window.location.pathname).toBe('/login')
  })

  it.each(['/', '/login'])('no link or button on %s leads to one', async (address) => {
    await openApp(address)
    const links = screen.getAllByRole('link').map((link) => link.getAttribute('href'))
    expect(links).toContain('/login')
    expect(links.filter((href) => OFF.includes(href ?? ''))).toEqual([])
    expect(screen.queryByRole('button', { name: /Google|Apple/ })).toBeNull()
  })

  it.each(['/', '/login'])('the footer on %s fills in the email at sign in, not in the address', async (address) => {
    await openApp(address)
    const box = screen.getByLabelText('Email to sign up with')
    fireEvent.change(box, { target: { value: 'me@shop.example' } })
    fireEvent.submit(box.closest('form')!)
    await signInPage()
    expect(screen.getByLabelText<HTMLInputElement>('Email address').value).toBe('me@shop.example')
    expect(window.location.href + JSON.stringify(window.history.state)).not.toContain('shop.example')
  })

  it.each(['otp_required', 'unverified'])('a sign-in answered with %s explains, and stays', async (status) => {
    backend.override['/auth/login'] = () => new Response(JSON.stringify({ status, challengeId: 'c1' }))
    await openApp('/login')
    submitSignIn()
    await screen.findByText(/isn’t available yet/)
    expect(window.location.pathname).toBe('/login')
  })
})
