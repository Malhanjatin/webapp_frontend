import type { User } from '../api'
import { useAuth } from '../contexts/AuthProvider'

/** The signed-in user. Only for pages nested inside RequireAuth. */
export function useUser(): User {
  const { user } = useAuth()
  if (!user) throw new Error('useUser must be used inside RequireAuth')
  return user
}
