/** Gives other features the signed-in user without the rest of the auth state. */
import type { User } from '../api'
import { useAuth } from '../contexts/AuthProvider'

/**
 * The signed-in user. Only for pages nested inside RequireAuth.
 *
 * @throws Error if nobody is signed in.
 */
export function useUser(): User {
  const { user } = useAuth()
  if (!user) throw new Error('useUser must be used inside RequireAuth')
  return user
}
