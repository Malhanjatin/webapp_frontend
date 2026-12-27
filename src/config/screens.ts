/**
 * Switches for screens that are built but have no backend yet. This is the only
 * place that turns them on: links, buttons and addresses all follow it.
 *
 * Attack: a form that leads nowhere still collects a real password or email.
 */
import { paths } from './paths'

type Screen = 'signUp' | 'verifyEmail' | 'loginCodes' | 'passwordReset' | 'google' | 'apple'

/** Set one to true only when the backend has its endpoints; see "Connect a backend" in the README. */
export const screens: Readonly<Record<Screen, boolean>> = {
  /** Needs verifyEmail too, because sign-up ends with a code by email. */
  signUp: false,
  verifyEmail: false,
  loginCodes: false,
  passwordReset: false,
  google: false,
  apple: false,
}

/** Where "Get Started" leads: sign-up when it's on, otherwise sign-in. */
export const getStartedPath = screens.signUp ? paths.register : paths.login
