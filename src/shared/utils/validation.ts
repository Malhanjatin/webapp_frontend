/** Checks that several features use. */

/**
 * Checks that an email looks right. Only the backend can tell whether it exists.
 *
 * @returns What is wrong, or undefined.
 */
export function emailError(value: string): string | undefined {
  if (!value.trim()) return 'Enter your email address.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return 'Enter a valid email, like name@example.com.'
}
