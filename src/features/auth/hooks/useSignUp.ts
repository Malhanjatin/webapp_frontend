import { useNavigate } from 'react-router-dom'
import { getStartedPath } from '@/config/screens'
import { useAuth } from '../contexts/AuthProvider'

/**
 * Opens sign-up, or sign-in while sign-up is off, with the email already filled in.
 *
 * Attack: an email in the URL would stay in browser history and server logs, so it travels in memory.
 */
export function useSignUp() {
  const { startFlow } = useAuth()
  const navigate = useNavigate()
  return (email: string) => {
    startFlow({ email })
    navigate(getStartedPath)
  }
}
