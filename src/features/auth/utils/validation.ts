/** Checks for the auth forms. They help the user; the backend has to check everything again. */

export const MIN_PASSWORD_LENGTH = 8

/**
 * Checks a new password. Existing passwords are never checked here, so changing the rule locks nobody
 * out.
 *
 * @returns What is wrong, or undefined.
 */
export function newPasswordError(value: string): string | undefined {
  if (!value) return 'Choose a password.'
  if (value.length < MIN_PASSWORD_LENGTH) return `Use at least ${MIN_PASSWORD_LENGTH} characters.`
}

/**
 * Checks that a code has 6 digits.
 *
 * @returns What is wrong, or undefined.
 */
export function codeError(value: string): string | undefined {
  if (!/^\d{6}$/.test(value)) return 'Enter all 6 digits.'
}

export type Strength = 0 | 1 | 2 | 3 | 4

const COMMON = /password|passw0rd|qwerty|letmein|welcome|admin|abc123|12345|iloveyou/i

/**
 * A rough guide for the user, not a security check.
 *
 * @returns 0 for empty, then 1 (weak) to 4 (strong).
 */
export function passwordStrength(value: string): Strength {
  if (!value) return 0
  if (value.length < MIN_PASSWORD_LENGTH || COMMON.test(value) || new Set(value).size < 5) return 1
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((kind) => kind.test(value)).length
  const points = kinds + (value.length >= 12 ? 1 : 0) + (value.length >= 16 ? 1 : 0)
  return points >= 5 ? 4 : points >= 3 ? 3 : 2
}
